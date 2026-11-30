import React from "react";
import { Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, card, easeBrand, FONT_BODY, FONT_HEAD, icon } from "../brand";
import type { StatScene as S } from "../types";
import { cueFrame, leadingNumber, rise, useEnter } from "../components/anim";
import { EvidenceTag } from "../components/EvidenceTag";
import { SceneProps, Stage } from "./common";

/** stat_card_kpi + progress_ring, animated: the number counts up as it is spoken. */
export const StatScene: React.FC<SceneProps<S>> = ({ scene, words, start, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // The headline number starts counting up right away (never sits at 0 waiting for the word).
  const cue = Math.min(20, cueFrame(words, start, fps, leadingNumber(scene.value), 10));
  const p = interpolate(frame, [cue, cue + 26], [0, 1], { easing: easeBrand, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Handles "95%", "11.6k", French "36,6 %" and space-grouped "540 000".
  const m = scene.value.match(/^([^\d]*)(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)([.,]\d+)?(.*)$/);
  const group = m?.[2].match(/[ \u00a0\u202f]/)?.[0] ?? "";
  const sep = m?.[3]?.[0] ?? ".";
  const decimals = m?.[3] ? m[3].length - 1 : 0;
  const target = m ? parseFloat(m[2].replace(/[ \u00a0\u202f]/g, "") + (m[3] ? "." + m[3].slice(1) : "")) : 0;
  const fmt = (n: number) => {
    const [i, d] = n.toFixed(decimals).split(".");
    return (group ? i.replace(/\B(?=(\d{3})+(?!\d))/g, group) : i) + (d ? sep + d : "");
  };
  const shown = m ? `${m[1]}${fmt(target * p)}${m[4]}` : scene.value;
  const pct = scene.value.includes("%") ? Math.min(100, target) : 100;
  const r = 250;
  const circ = 2 * Math.PI * r;
  const secCue = scene.secondary ? cueFrame(words, start, fps, leadingNumber(scene.secondary.value), Math.round(durationInFrames * 0.55), cue + 1) : 0;
  const sec = useEnter(secCue, 20);
  const head = useEnter(4);

  return (
    <Stage durationInFrames={durationInFrames}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", ...rise(head, 30) }}>
        <EvidenceTag kind={scene.evidence} scale={0.9} />
        <Img src={icon(scene.icon)} style={{ width: 120, height: 120 }} />
      </div>
      <div style={{ position: "relative", width: 600, height: 600, alignSelf: "center", marginTop: 10 }}>
        <svg width={600} height={600} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
          <circle cx={300} cy={300} r={r} stroke="rgba(148,163,184,0.18)" strokeWidth={34} fill="none" />
          <circle cx={300} cy={300} r={r} stroke={C.accent} strokeWidth={34} fill="none" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - (pct / 100) * p)} style={{ filter: "drop-shadow(0 0 18px rgba(251,191,36,0.5))" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: scene.value.length <= 5 ? 190 : Math.floor((190 * 5) / scene.value.length), color: C.light, lineHeight: 1, whiteSpace: "nowrap" }}>{shown}</div>
        </div>
      </div>
      <div style={{ textAlign: "center", fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 52, color: C.light, marginTop: 10, opacity: p }}>{scene.label}</div>
      {scene.secondary && (
        <div style={{ ...card, marginTop: 34, padding: "24px 34px", display: "flex", alignItems: "center", gap: 28, ...rise(sec, 50) }}>
          <Img src={icon("icon_arrow_trend_up_accent")} style={{ width: 90, height: 90 }} />
          <div>
            <div style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 76, color: C.accent, lineHeight: 1, whiteSpace: "nowrap" }}>{scene.secondary.value}</div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 34, color: C.light, marginTop: 6 }}>{scene.secondary.label}</div>
          </div>
        </div>
      )}
    </Stage>
  );
};
