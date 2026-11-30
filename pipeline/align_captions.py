"""Step 4: word-level caption timing for your narration, plus where each scene starts.

Usage:
    python pipeline/align_captions.py --reel <reel-id>                  (Whisper, recommended)
    python pipeline/align_captions.py --reel <reel-id> --model base     (faster, less accurate)
    python pipeline/align_captions.py --reel <reel-id> --tts-timing     (no Whisper: use placeholder_tts timings)

Whisper (faster-whisper, "small" model, int8 on CPU) listens to narration.wav and returns a time for
every word. Those words are then matched to the script in reel.json, so captions use your script's
spelling ("ynk-techusa.com", "753") and each scene starts exactly when you start saying it.
If you ad-lib, the captions follow what Whisper heard for the extra words.

Reads  public/reels/<reel-id>/reel.json and narration.wav (or .mp3/.m4a)
Writes public/reels/<reel-id>/captions.json
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_NAMES = ["narration.wav", "narration.mp3", "narration.m4a", "narration.flac"]


def norm(word: str) -> str:
    return re.sub(r"[^a-z0-9]", "", word.lower())


def script_words(reel: dict) -> list[dict]:
    out = []
    for scene in reel["scenes"]:
        for w in scene["narration"].split():
            out.append({"text": w, "scene": scene["id"]})
    return out


def audio_duration(path: Path) -> float:
    import soundfile as sf

    try:
        return sf.info(str(path)).duration
    except Exception:
        from faster_whisper.audio import decode_audio

        return len(decode_audio(str(path))) / 16000


def whisper_words(audio: Path, model_size: str, script_text: str, lang: str = "en") -> list[dict]:
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(
        str(audio), language=lang, word_timestamps=True, vad_filter=True,
        initial_prompt=script_text[:800],  # helps with names like Lobito, Kolwezi, YNK
    )
    words = []
    for seg in segments:
        for w in seg.words or []:
            words.append({"text": w.word.strip(), "start": float(w.start), "end": float(w.end)})
    return words


def tts_timing_words(folder: Path) -> list[dict]:
    """Spread each sentence's words across its measured duration, weighted by word length."""
    words = []
    for sent in json.loads((folder / "tts_timing.json").read_text(encoding="utf-8")):
        toks = sent["text"].split()
        weights = [len(norm(t)) + 2 for t in toks]
        total, t = sum(weights), sent["start"]
        span = sent["end"] - sent["start"]
        for tok, wt in zip(toks, weights):
            d = span * wt / total
            words.append({"text": tok, "start": round(t, 3), "end": round(t + d, 3)})
            t += d
    return words


def align(script: list[dict], heard: list[dict]) -> list[dict]:
    """Give every script word a time from the matching heard word; interpolate the gaps."""
    a = [norm(w["text"]) for w in script]
    b = [norm(w["text"]) for w in heard]
    timed: list[dict | None] = [None] * len(script)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                timed[i1 + k] = {"start": heard[j1 + k]["start"], "end": heard[j1 + k]["end"]}
        elif tag == "replace" and j2 > j1:
            # e.g. script "96,000" vs heard "96" "000": share the heard span across the script words
            start, end = heard[j1]["start"], heard[j2 - 1]["end"]
            n = i2 - i1
            for k in range(n):
                timed[i1 + k] = {"start": start + (end - start) * k / n, "end": start + (end - start) * (k + 1) / n}

    # Fill runs of words Whisper missed by spreading them between the known neighbours.
    if not any(timed):
        raise SystemExit("Could not match the audio to the script. Is narration.wav the right recording?")
    i = 0
    while i < len(timed):
        if timed[i]:
            i += 1
            continue
        j = i
        while j < len(timed) and not timed[j]:
            j += 1
        n = j - i
        lo = timed[i - 1]["end"] if i > 0 else max(0.0, timed[j]["start"] - 0.3 * n)
        hi = timed[j]["start"] if j < len(timed) else lo + 0.3 * n
        for k in range(n):
            timed[i + k] = {"start": lo + (hi - lo) * k / n, "end": lo + (hi - lo) * (k + 1) / n}
        i = j

    return [{"text": w["text"], "scene": w["scene"], "start": round(t["start"], 3), "end": round(t["end"], 3)}
            for w, t in zip(script, timed)]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--reel", required=True)
    ap.add_argument("--model", default="small", help="Whisper size: tiny, base, small, medium")
    ap.add_argument("--tts-timing", action="store_true", help="Use tts_timing.json from placeholder_tts.py instead of Whisper")
    args = ap.parse_args()

    folder = ROOT / "public" / "reels" / args.reel
    reel = json.loads((folder / "reel.json").read_text(encoding="utf-8"))
    audio = next((folder / n for n in AUDIO_NAMES if (folder / n).exists()), None)
    if not audio:
        raise SystemExit(f"No narration audio in {folder}. Expected one of {AUDIO_NAMES}.")

    script = script_words(reel)
    if args.tts_timing:
        heard = tts_timing_words(folder)
        engine = "tts-timing"
    else:
        print(f"Transcribing {audio.name} with Whisper '{args.model}' on CPU (about 1-3 minutes)...")
        heard = whisper_words(audio, args.model, " ".join(w["text"] for w in script), reel.get("lang", "en"))
        engine = f"faster-whisper-{args.model}"

    words = align(script, heard)
    duration = audio_duration(audio)
    scenes = []
    for i, scene in enumerate(reel["scenes"]):
        sw = [w for w in words if w["scene"] == scene["id"]]
        scenes.append({"id": scene["id"], "start": sw[0]["start"], "end": sw[-1]["end"]})
    # Each scene runs until the next one starts; the first starts at 0 and the last holds to the end.
    for i, s in enumerate(scenes):
        s["from"] = 0.0 if i == 0 else round(max(0.0, s["start"] - 0.15), 3)
    for i, s in enumerate(scenes):
        s["to"] = scenes[i + 1]["from"] if i + 1 < len(scenes) else round(duration, 3)

    out = {"engine": engine, "audio": audio.name, "duration": round(duration, 3), "scenes": scenes, "words": words}
    (folder / "captions.json").write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Saved {folder / 'captions.json'}: {len(words)} words, {len(scenes)} scenes, {duration:.1f}s")
    for s in scenes:
        print(f"  {s['id']:<10} {s['from']:6.2f}s -> {s['to']:6.2f}s")


if __name__ == "__main__":
    main()
