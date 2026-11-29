import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, card, easeBrand, FONT_BODY, FONT_HEAD } from "../brand";
import type { TimelineScene as S } from "../types";
import { cueFrame, leadingNumber } from "../components/anim";
import { EvidenceTag } from "../components/EvidenceTag";
import { SceneProps, Stage, Title } from "./common";

/** timeline_vertical_4step.svg, animated: each step lights up when its year is spoken. */
export const TimelineScene: React.FC<SceneProps<S>> = ({ scene, words, start, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = scene.steps.length;
  const spacing = Math.max(1, (durationInFrames - 30) / n);
  let last = 0;
  const cues = scene.steps.map((s, i) => {
    const f = cueFrame(words, start, fps, leadingNumber(s.label) || s.label, Math.round(12 + i * spacing), last);
    last = Math.max(last, f);
    return Math.max(f, i === 0 ? 10 : 0);
  });
  const rowH = 190;
  const lineP = interpolate(frame, [cues[0], cues[n - 1] + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Stage durationInFrames={durationInFrames}>
      <Title text={scene.title} />
      {scene.evidence && (
        <div style={{ marginBottom: 40 }}>
          <EvidenceTag kind={scene.evidence} scale={0.9} />
        </div>
      )}
      <div style={{ position: "relative", paddingLeft: 90 }}>
        <div style={{ position: "absolute", left: 32, top: 30, width: 6, height: rowH * (n - 1), borderRadius: 3, background: "rgba(148,163,184,0.2)" }} />
        <div style={{ position: "absolute", left: 32, top: 30, width: 6, height: rowH * (n - 1) * lineP, borderRadius: 3, background: C.primary, boxShadow: `0 0 18px ${C.primary}` }} />
        {scene.steps.map((s, i) => {
          const p = interpolate(frame, [cues[i], cues[i] + 14], [0, 1], { easing: easeBrand, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const isLast = i === n - 1;
          return (
            <div key={i} style={{ position: "relative", height: rowH, display: "flex", alignItems: "flex-start" }}>
              <div
                style={{
                  position: "absolute",
                  left: -76,
                  top: 12,
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  border: `5px solid ${p > 0.1 ? (isLast ? C.accent : C.primary) : C.subtle}`,
                  background: p > 0.5 ? (isLast ? C.accent : C.primary) : C.dark,
                  transform: `scale(${0.6 + 0.4 * p})`,
                }}
              />
              <div style={{ ...card, padding: "18px 28px", width: "100%", opacity: 0.25 + 0.75 * p, transform: `translateX(${(1 - p) * 40}px)` }}>
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 52, color: isLast ? C.accent : C.primary }}>{s.label}</div>
                <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 38, color: C.light, marginTop: 4 }}>{s.text}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};
