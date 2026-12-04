import React from "react";
import { useVideoConfig } from "remotion";
import { C, card, EVIDENCE_STYLE, FONT_BODY, FONT_HEAD } from "../brand";
import type { CompareScene as S } from "../types";
import { cueFrame, leadingNumber, rise, useEnter, usePop } from "../components/anim";
import { EvidenceTag } from "../components/EvidenceTag";
import { SceneProps, Stage, Title } from "./common";
import { useT } from "../i18n";

const Side: React.FC<{ side: S["left"]; delay: number; big?: boolean }> = ({ side, delay }) => {
  const p = useEnter(delay, 20);
  const pop = usePop(delay + 4);
  const color = EVIDENCE_STYLE[side.status].color === C.muted ? C.light : EVIDENCE_STYLE[side.status].color;
  return (
    <div style={{ ...card, padding: "40px 44px", ...rise(p, 60), borderColor: side.status === "committed" ? "rgba(251,191,36,0.55)" : undefined }}>
      <EvidenceTag kind={side.status} scale={0.8} />
      <div style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 150, lineHeight: 1.05, color, marginTop: 18, transform: `scale(${0.85 + 0.15 * pop})`, transformOrigin: "left center" }}>
        {side.value}
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 40, color: C.light }}>{side.label}</div>
    </div>
  );
};

/** comparison_frame_vs.svg, stacked for 9:16; the right side lands when its number is spoken. */
export const CompareScene: React.FC<SceneProps<S>> = ({ scene, words, start, durationInFrames }) => {
  const T = useT();
  const { fps } = useVideoConfig();
  // The first card is on screen right away; the second lands when its number is spoken.
  const leftCue = Math.min(16, cueFrame(words, start, fps, leadingNumber(scene.left.value), 16));
  const rightCue = cueFrame(words, start, fps, leadingNumber(scene.right.value), Math.round(durationInFrames * 0.55), leftCue + 1);
  const vs = usePop(Math.min(leftCue, rightCue) + 10);
  return (
    <Stage durationInFrames={durationInFrames}>
      <Title text={scene.title} />
      <Side side={scene.left} delay={leftCue} />
      <div style={{ display: "flex", justifyContent: "center", margin: "-6px 0", zIndex: 2 }}>
        <div
          style={{
            width: 110,
            height: 110,
            borderRadius: "50%",
            background: C.dark,
            border: `4px solid ${C.accent}`,
            color: C.accent,
            fontFamily: FONT_HEAD,
            fontWeight: 900,
            fontSize: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${vs})`,
          }}
        >
          {T.vs}
        </div>
      </div>
      <Side side={scene.right} delay={rightCue} />
    </Stage>
  );
};
