import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { easeBrand } from "../brand";
import type { Word } from "../types";

/** 0 -> 1 over `dur` frames starting at `delay`, brand ease. */
export const useEnter = (delay = 0, dur = 18) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [delay, delay + dur], [0, 1], {
    easing: easeBrand,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

/** Springy 0 -> ~1 pop starting at `delay`. */
export const usePop = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 140, mass: 0.7 } });
};

export const rise = (p: number, dist = 60) => ({
  opacity: p,
  transform: `translateY(${(1 - p) * dist}px)`,
});

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Frame (relative to the scene) when the narrator says `token`, so visuals land on the word.
 * Matches on the start of the normalised word ("96" matches "96,000"). Falls back to `fallback`.
 */
export const cueFrame = (words: Word[], sceneStart: number, fps: number, token: string, fallback: number, after = 0) => {
  const t = norm(token);
  if (!t) return fallback;
  const w = words.find((x) => (x.start - sceneStart) * fps >= after && norm(x.text).startsWith(t));
  return w ? Math.max(0, Math.round((w.start - sceneStart) * fps) - 4) : fallback;
};

/** Leading number in a label, e.g. "2026*" -> "2026", "$753M" -> "753". */
export const leadingNumber = (s: string) => (s.match(/\d+(?:[.,]\d+)?/)?.[0] ?? "").replace(/[.,]/g, "");
