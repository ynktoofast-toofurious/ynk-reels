"""Step 2: have Claude turn article.json into a ~80 second reel script (reel.json).

Usage:
    python pipeline/write_script.py --reel <reel-id> [--seconds 80]

Needs an Anthropic API key: set ANTHROPIC_API_KEY (PowerShell: $env:ANTHROPIC_API_KEY="sk-ant-...").
No key? Paste article.json into Claude chat with the prompt in this file and save the answer as reel.json.

Reads  public/reels/<reel-id>/article.json
Writes public/reels/<reel-id>/reel.json   (review and edit it before recording!)
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import anthropic

ROOT = Path(__file__).resolve().parent.parent
ICONS = sorted(p.stem for p in (ROOT / "public" / "brand" / "icons").glob("*.svg"))
EVIDENCE = ["observed", "projected", "committed", "scenario"]

S = {"type": "string"}
EV = {"type": "string", "enum": EVIDENCE}
ICON = {"type": "string", "enum": ICONS}


def obj(props: dict, required: list[str] | None = None) -> dict:
    return {"type": "object", "properties": props, "required": required or list(props), "additionalProperties": False}


def scene(kind: str, props: dict, required: list[str] | None = None) -> dict:
    base = {"id": S, "type": {"type": "string", "enum": [kind]}, "narration": S, "source": S}
    req = ["id", "type", "narration", "source"] + (required if required is not None else list(props))
    return obj({**base, **props}, req)


SCENE_SCHEMAS = [
    scene("hook", {"kicker": S, "title": S, "highlight": S, "icon": ICON}),
    scene("stat", {"value": S, "label": S, "icon": ICON, "evidence": EV,
                   "secondary": {"anyOf": [obj({"value": S, "label": S}), {"type": "null"}]}}),
    scene("bars", {"title": S, "unit": S, "note": S,
                   "bars": {"type": "array", "items": obj({"label": S, "value": {"type": "number"}, "display": S, "status": EV})}}),
    scene("compare", {"title": S, "left": obj({"value": S, "label": S, "status": EV}),
                      "right": obj({"value": S, "label": S, "status": EV})}),
    scene("timeline", {"title": S, "evidence": EV, "steps": {"type": "array", "items": obj({"label": S, "text": S})}}),
    scene("points", {"title": S, "items": {"type": "array", "items": obj({"icon": ICON, "text": S})}}),
    scene("context", {"kicker": S, "title": S, "body": S, "icon": ICON,
                      "facts": {"anyOf": [{"type": "array", "items": obj({"value": S, "label": S})}, {"type": "null"}]}}),
    scene("cta", {"headline": S, "url": S}),
]

REEL_SCHEMA = obj({
    "scenes": {"type": "array", "items": {"anyOf": SCENE_SCHEMAS}},
})

SYSTEM = """You write short vertical-video scripts (Instagram Reels / TikTok / Shorts) for YNK Tech USA,
a data-driven publisher on the economy, AI, business and Africa. Tagline: "Intelligence for the Curious".
The creator records the narration in their own voice, so write it the way a sharp, friendly analyst talks.

Rules:
- Total narration about {words} words (~{seconds} seconds at 160 words per minute). Short sentences.
- Scene 1 is a "hook": a question or surprising contrast in the first 3 seconds.
- Scene 2 is "context" (the backstory), BEFORE any statistics: explain what the topic is, where it is,
  and why it matters, for a viewer who has never heard of it. 40-60 words of narration. "kicker" is
  "THE BACKSTORY", "body" is a 1-2 sentence on-screen summary (under 170 characters), "facts" holds
  0-3 short background facts from the article (value under 10 characters, label under 30).
  When a data scene starts, briefly say what is being measured before giving the number.
- EXCEPTION, job-opening roundups (e.g. a "Hiring Radar" of open roles): NO context scene. Go straight
  to the point: 5-6 scenes, about 120 words (~50 seconds) total, overriding the length above.
- Last scene is "cta" ("Read the full {kind} on ynk-techusa.com, and follow YNK Tech for more.").
- 6 to 8 scenes. Use the visual types that fit the data: stat (one big number), bars (2-5 values),
  compare (two numbers side by side), timeline (3-5 dated steps), points (3-5 short items).
- Every number must come from the article. Never invent or round in a way that changes meaning.
  Tag each number's evidence: observed (measured), projected (forecast), committed (pledged money),
  scenario (illustrative model). Keep the article's caveats when they matter (e.g. forecast vs actual).
- On-screen text is short: titles under 45 characters, labels under 40, bar "display" like "265k".
- Narration should say numbers the way a person says them ("about 95 percent", "753 million dollars").
- "source" is a short citation for the scene, like "USGS 2024 [4]". Use "" for hook and cta.
- "highlight" is the exact words in the hook title to colour amber.
- Pick icons only from the allowed list; choose ones that match the topic.
"""


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--reel", required=True)
    ap.add_argument("--seconds", type=int, default=80)
    ap.add_argument("--model", default="claude-opus-5-5")
    args = ap.parse_args()

    folder = ROOT / "public" / "reels" / args.reel
    article = json.loads((folder / "article.json").read_text(encoding="utf-8"))
    words = round(args.seconds * 160 / 60)

    client = anthropic.Anthropic()
    # Server-side fallback: if the request is declined, the API retries it on a fallback model.
    response = client.beta.messages.create(
        model=args.model,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        max_tokens=16000,
        thinking={"type": "adaptive"},
        output_config={"effort": "high", "format": {"type": "json_schema", "schema": REEL_SCHEMA}},
        system=SYSTEM.format(words=words, seconds=args.seconds, kind=article.get("type", "analysis")),
        messages=[{
            "role": "user",
            "content": f"Article title: {article['title']}\nSummary: {article['summary']}\n"
                       f"Type: {article['type']}  Date: {article['date']}\n\n{article['text']}",
        }],
    )
    if response.stop_reason == "refusal":
        sys.exit("Claude declined this request. Try again or write the script by hand.")
    if response.stop_reason == "max_tokens":
        sys.exit("Response was cut off. Re-run the command.")
    text = next(b.text for b in response.content if b.type == "text")
    reel = json.loads(text)

    out = {
        "id": args.reel,
        "article": {k: article[k] for k in ("title", "url", "type", "date")},
        "scenes": reel["scenes"],
    }
    (folder / "reel.json").write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    total = sum(len(s["narration"].split()) for s in out["scenes"])
    print(f"Saved {folder / 'reel.json'}: {len(out['scenes'])} scenes, {total} words (~{total * 60 // 160}s)")
    print("\nNarration to record:\n")
    for s in out["scenes"]:
        print(s["narration"], "\n")


if __name__ == "__main__":
    main()
