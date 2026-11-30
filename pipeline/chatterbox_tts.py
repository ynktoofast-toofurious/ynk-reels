"""Step 3: narrate reel.json in YOUR cloned voice with Chatterbox (open source, MIT).

Usage:
    python pipeline/chatterbox_tts.py --reel <reel-id> --sample voice_samples/voice_sample.wav

Runs on an NVIDIA GPU if there is one, otherwise on CPU (slower: roughly 5-15 minutes for a
60-second reel on a 4-core machine). The GitHub Actions workflow uses this on CPU; the Colab
notebook does the same thing on a free GPU.

Install (CPU):
    pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu
    pip install -r pipeline/requirements-chatterbox.txt
First run downloads the Chatterbox model (~3 GB) from Hugging Face.

Voice sample: 15-30 seconds of clean speech (see README, "Recording your voice sample").
Writes public/reels/<reel-id>/narration.wav
"""
from __future__ import annotations

import argparse
import json
import re
import time
from pathlib import Path

from pronounce import spoken

ROOT = Path(__file__).resolve().parent.parent
SENTENCE_GAP = 0.18
SCENE_GAP = 0.40


def sentences(text: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--reel", required=True)
    ap.add_argument("--sample", required=True, type=Path, help="Your 15-30 s voice sample (wav/mp3)")
    ap.add_argument("--exaggeration", type=float, default=0.5, help="0.3 calm, 0.5 natural, 0.7 energetic")
    ap.add_argument("--cfg-weight", type=float, default=0.5, help="lower = slower, more deliberate pacing")
    ap.add_argument("--seed", type=int, default=42)
    args = ap.parse_args()

    import torch
    import torchaudio as ta

    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cpu":
        # Checkpoints were saved on GPU; make sure they load on a CPU-only machine.
        _load = torch.load
        torch.load = lambda *a, **k: _load(*a, **{**k, "map_location": k.get("map_location") or torch.device("cpu")})
        torch.set_num_threads(max(1, torch.get_num_threads()))

    folder = ROOT / "public" / "reels" / args.reel
    reel = json.loads((folder / "reel.json").read_text(encoding="utf-8"))
    lang = reel.get("lang", "en")
    if lang == "en":
        from chatterbox.tts import ChatterboxTTS as Model
        extra = {}
    else:
        # Same voice cloning, speaking another language (French, Spanish, ...)
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS as Model
        extra = {"language_id": lang}
    if not args.sample.exists():
        raise SystemExit(f"Voice sample not found: {args.sample}")

    t0 = time.time()
    print(f"Loading Chatterbox on {device}...", flush=True)
    model = Model.from_pretrained(device=device)
    sr = model.sr
    torch.manual_seed(args.seed)

    # Analyse the voice sample once, then reuse it for every sentence.
    prompt = {"audio_prompt_path": str(args.sample)}
    if hasattr(model, "prepare_conditionals"):
        model.prepare_conditionals(str(args.sample), exaggeration=args.exaggeration)
        prompt = {}

    silence = lambda s: torch.zeros(1, int(s * sr))
    pieces = [silence(0.25)]
    for scene in reel["scenes"]:
        for sent in sentences(scene["narration"]):
            wav = model.generate(spoken(sent, lang), exaggeration=args.exaggeration, cfg_weight=args.cfg_weight, **prompt, **extra)
            pieces += [wav.detach().cpu(), silence(SENTENCE_GAP)]
        pieces.append(silence(SCENE_GAP))
        print(f"  {scene['id']}: done ({time.time() - t0:.0f}s elapsed)", flush=True)

    narration = torch.cat(pieces, dim=1)
    for old in folder.glob("narration.*"):
        old.unlink()
    ta.save(str(folder / "narration.wav"), narration, sr)
    print(f"Saved {folder / 'narration.wav'} ({narration.shape[1] / sr:.1f}s) in {time.time() - t0:.0f}s")


if __name__ == "__main__":
    main()
