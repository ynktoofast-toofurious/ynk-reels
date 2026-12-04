import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, card, easeBrand, EVIDENCE_STYLE, FONT_BODY, FONT_HEAD } from "../brand";
import type { BarsScene as S, Evidence } from "../types";
import { cueFrame, leadingNumber } from "../components/anim";
import { EvidenceTag } from "../components/EvidenceTag";
import { SceneProps, Stage, Title } from "./common";

const fill = (k: Evidence) => {
  const s = EVIDENCE_STYLE[k];
  if (s.solid) return { background: `linear-gradient(180deg, ${k === "committed" ? C.accent : C.secondary}, ${s.color})` };
  return {
    background: `repeating-linear-gradient(135deg, rgba(41,181,232,0.28) 0 14px, rgba(41,181,232,0.08) 14px 28px)`,
    border: `4px dashed ${s.color}`,
  };
};

/** chart_frame_bar_primary.svg, animated: each bar grows when its number is spoken. */
export const BarsScene: React.FC<SceneProps<S>> = ({ scene, words, start, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const max = Math.max(...scene.bars.map((b) => b.value));
  const chartH = 560;
  const kinds = Array.from(new Set(scene.bars.map((b) => b.status)));
  let last = 0;
  const cues = scene.bars.map((b, i) => {
    const f = cueFrame(words, start, fps, leadingNumber(b.display) || String(Math.round(b.value)), 14 + i * 40, last);
    last = Math.max(last, f + 1);
    return f;
  });
  const noteP = interpolate(frame, [cues[cues.length - 1] + 30, cues[cues.length - 1] + 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Stage durationInFrames={durationInFrames}>
      <Title text={scene.title} />
      <div style={{ display: "flex", gap: 16, marginBottom: 26 }}>
        {kinds.map((k) => (
          <EvidenceTag key={k} kind={k} scale={0.8} />
        ))}
      </div>
      <div style={{ ...card, padding: "36px 40px 24px", position: "relative" }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28, color: C.muted, marginBottom: 10 }}>{scene.unit}</div>
        <div style={{ height: chartH, display: "flex", alignItems: "flex-end", justifyContent: "space-around", borderBottom: `3px solid rgba(148,163,184,0.35)` }}>
          {scene.bars.map((b, i) => {
            const p = interpolate(frame, [cues[i], cues[i] + 20], [0, 1], { easing: easeBrand, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const h = Math.max(8, (b.value / max) * (chartH - 90)) * p;
            const color = b.status === "committed" ? C.accent : b.status === "scenario" ? C.muted : C.primary;
            return (
              <div key={i} style={{ width: 200, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 60, color: b.status === "projected" ? C.secondary : C.light, opacity: p, marginBottom: 12, whiteSpace: "nowrap" }}>
                  {b.display}
                </div>
                <div style={{ width: "100%", height: h, opacity: p > 0.01 ? 1 : 0, borderRadius: "12px 12px 0 0", boxShadow: p > 0 ? `0 0 30px rgba(41,181,232,0.35)` : "none", ...fill(b.status), borderColor: color }} />
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 14 }}>
          {scene.bars.map((b, i) => (
            <div key={i} style={{ width: 200, textAlign: "center", fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 36, color: C.muted }}>
              {b.label}
            </div>
          ))}
        </div>
      </div>
      {scene.note && (
        <div style={{ marginTop: 26, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 32, color: C.accent, opacity: noteP }}>{scene.note}</div>
      )}
    </Stage>
  );
};
