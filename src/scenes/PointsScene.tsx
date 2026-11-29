import React from "react";
import { Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, card, easeBrand, FONT_BODY, icon } from "../brand";
import type { PointsScene as S } from "../types";
import { SceneProps, Stage, Title } from "./common";

/** key_findings_card style list; items arrive one by one across the narration. */
export const PointsScene: React.FC<SceneProps<S>> = ({ scene, words, start, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = scene.items.length;
  // Spread the items over the part of the scene after the first sentence.
  const firstStop = words.find((w) => /[.:]$/.test(w.text));
  const begin = firstStop ? Math.max(12, Math.round((firstStop.end - start) * fps) - 10) : 20;
  const span = Math.max(n * 10, durationInFrames - begin - 30);
  return (
    <Stage durationInFrames={durationInFrames}>
      <Title text={scene.title} />
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {scene.items.map((it, i) => {
          const d = begin + (i * span) / n;
          const p = interpolate(frame, [d, d + 14], [0, 1], { easing: easeBrand, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div
              key={i}
              style={{
                ...card,
                display: "flex",
                alignItems: "center",
                gap: 28,
                padding: "20px 28px",
                opacity: 0.15 + 0.85 * p,
                transform: `translateX(${(1 - p) * 80}px)`,
                borderColor: p > 0.9 && i === Math.min(n - 1, Math.floor(((frame - begin) / span) * n)) ? "rgba(251,191,36,0.7)" : undefined,
              }}
            >
              <div style={{ width: 96, height: 96, borderRadius: 12, background: "rgba(41,181,232,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Img src={icon(it.icon)} style={{ width: 76, height: 76 }} />
              </div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 40, color: C.light, lineHeight: 1.2 }}>{it.text}</div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};
