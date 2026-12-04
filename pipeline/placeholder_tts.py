"""Optional: make a placeholder narration with Kokoro (free, offline, CPU) to preview a reel
before you record your own voice. This is NOT your cloned voice; use the Chatterbox Colab for that.

Usage:
    python pipeline/placeholder_tts.py --reel <reel-id> [--voice af_heart] [--speed 1.05]

First run downloads the Kokoro model (~120 MB) into models/.
Writes public/reels/<reel-id>/narration.wav and tts_timing.json (sentence timings, used by
align_captions.py --tts-timing when Whisper is not available).
"""
from __future__ import annotations

import argparse
import json
import re
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf

from pronounce import spoken

ROOT = Path(__file__).resolve().parent.parent
MODELS = ROOT / "models"
REL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {"kokoro-v1.0.int8.onnx": REL + "kokoro-v1.0.int8.onnx", "voices-v1.0.bin": REL + "voices-v1.0.bin"}

SENTENCE_GAP = 0.18  # seconds of silence between sentences
SCENE_GAP = 0.40     # seconds between scenes


def ensure_models() -> None:
    MODELS.mkdir(exist_ok=True)
    for name, url in FILES.items():
        if not (MODELS / name).exists():
            print(f"Downloading {name} ...")
            urllib.request.urlretrieve(url, MODELS / name)


def sentences(text: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?])(?<![A-Z]\.[A-Z]\.)\s+", text) if s.strip()]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--reel", required=True)
    ap.add_argument("--voice", default=None, help="Kokoro voice, e.g. af_heart, am_michael, bf_emma (default: af_heart; ff_siwis for French reels)")
    ap.add_argument("--speed", type=float, default=1.05)
    args = ap.parse_args()

    from kokoro_onnx import Kokoro

    ensure_models()
    tts = Kokoro(str(MODELS / "kokoro-v1.0.int8.onnx"), str(MODELS / "voices-v1.0.bin"))
    folder = ROOT / "public" / "reels" / args.reel
    reel = json.loads((folder / "reel.json").read_text(encoding="utf-8"))
    lang = reel.get("lang", "en")
    args.voice = args.voice or ("ff_siwis" if lang == "fr" else "af_heart")

    chunks, timing, t, sr = [], [], 0.25, 24000
    chunks.append(np.zeros(int(0.25 * sr), dtype=np.float32))
    for scene in reel["scenes"]:
        for sent in sentences(scene["narration"]):
            audio, sr = tts.create(spoken(sent, lang), voice=args.voice, speed=args.speed, lang="fr-fr" if lang == "fr" else "en-us")
            audio = np.asarray(audio, dtype=np.float32)
            timing.append({"scene": scene["id"], "text": sent, "start": round(t, 3), "end": round(t + len(audio) / sr, 3)})
            chunks += [audio, np.zeros(int(SENTENCE_GAP * sr), dtype=np.float32)]
            t += len(audio) / sr + SENTENCE_GAP
        chunks.append(np.zeros(int(SCENE_GAP * sr), dtype=np.float32))
        t += SCENE_GAP
        print(f"  {scene['id']}: done")

    wav = np.concatenate(chunks)
    for old in folder.glob("narration.*"):
        old.unlink()
    sf.write(folder / "narration.wav", wav, sr)
    (folder / "tts_timing.json").write_text(json.dumps(timing, indent=2), encoding="utf-8")
    print(f"Saved {folder / 'narration.wav'} ({len(wav) / sr:.1f}s, voice {args.voice})")


if __name__ == "__main__":
    main()
