"""Run steps 1-4 in one go: article link -> article.json -> reel.json -> narration -> captions.json.
Used by the GitHub Actions workflow, and handy on your laptop too.

Usage:
    python pipeline/make_reel.py https://ynk-techusa.com/latest/<slug> [--reel <id>] [--voice chatterbox|kokoro|existing] [--sample voice_samples/voice_sample.wav] [--seconds 60]

--voice existing  keeps a narration file you already put in the reel folder (for example from the Colab notebook).
Prints the reel id on the last line as  REEL_ID=<id>  (the workflow reads it).
"""
from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PY = sys.executable


def run(*args: str) -> None:
    print("\n$", " ".join(args), flush=True)
    subprocess.run([PY, *args], check=True, cwd=ROOT)


def default_reel_id(article: str) -> str:
    slug = re.sub(r"[^a-z0-9-]", "", article.rstrip("/").split("/")[-1].lower())
    words = [w for w in slug.split("-") if w and w not in {"the", "a", "an", "of", "to", "and", "from", "in", "on", "for"}]
    return "-".join(words[:4]) or "reel"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("article")
    ap.add_argument("--reel")
    ap.add_argument("--voice", default="chatterbox", choices=["chatterbox", "kokoro", "existing"])
    ap.add_argument("--sample", default="voice_samples/voice_sample.wav", help="Voice sample for chatterbox")
    ap.add_argument("--seconds", default="60")
    ap.add_argument("--whisper-model", default="small")
    args = ap.parse_args()

    reel = args.reel or default_reel_id(args.article)
    run("pipeline/fetch_article.py", args.article, "--reel", reel)
    run("pipeline/write_script.py", "--reel", reel, "--seconds", args.seconds)
    if args.voice == "chatterbox":
        run("pipeline/chatterbox_tts.py", "--reel", reel, "--sample", args.sample)
    elif args.voice == "kokoro":
        run("pipeline/placeholder_tts.py", "--reel", reel)
    run("pipeline/align_captions.py", "--reel", reel, "--model", args.whisper_model)

    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a", encoding="utf-8") as f:
            f.write(f"reel_id={reel}\n")
    print(f"\nREEL_ID={reel}")


if __name__ == "__main__":
    main()
