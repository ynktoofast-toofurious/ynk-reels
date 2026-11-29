import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT_HEAD, SAFE } from "../brand";
import type { Word } from "../types";
import { rise, useEnter } from "../components/anim";

export type SceneProps<S> = { scene: S; words: Word[]; start: number; durationInFrames: number };

/** Content area between the header and the captions, with a soft enter/exit for the whole scene. */
export const Stage: React.FC<{ durationInFrames: number; children: React.ReactNode }> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: out, transform: `translateY(${(1 - out) * -30}px)` }}>
      <div style={{ position: "absolute", top: 270, left: SAFE.left, right: SAFE.left, height: 1040, display: "flex", flexDirection: "column" }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** headline_bar_dark.svg style title: amber edge bar + bold heading. */
export const Title: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const p = useEnter(delay);
  return (
    <div style={{ display: "flex", alignItems: "stretch", gap: 22, marginBottom: 46, ...rise(p, 40) }}>
      <div style={{ width: 10, borderRadius: 5, background: C.accent }} />
      <div style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 64, lineHeight: 1.12, color: C.light }}>{text}</div>
    </div>
  );
};
