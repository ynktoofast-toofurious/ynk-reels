import React from "react";
import { Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, card, easeBrand, FONT_BODY, FONT_HEAD, icon } from "../brand";
import type { ContextScene as S } from "../types";
import { rise, useEnter } from "../components/anim";
import { SceneProps, Stage } from "./common";
import { useT } from "../i18n";

/** "The backstory": sets up what the viewer needs to know before the numbers. */
export const ContextScene: React.FC<SceneProps<S>> = ({ scene, durationInFrames }) => {
  const T = useT();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = useEnter(0);
  const title = useEnter(6);
  const body = useEnter(14, 24);
  const facts = scene.facts ?? [];
  // Facts arrive one by one across the middle of the scene.
  const factStart = Math.min(durationInFrames * 0.3, fps * 3);
  const factGap = facts.length ? (durationInFrames * 0.6 - factStart) / facts.length : 0;

  return (
    <Stage durationInFrames={durationInFrames}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, ...rise(head, 30) }}>
        <div style={{ width: 120, height: 120, ...card, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={icon(scene.icon)} style={{ width: 88, height: 88 }} />
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 34, letterSpacing: 6, color: C.accent }}>{scene.kicker || T.backstory}</div>
      </div>
      <div style={{ marginTop: 40, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 70, lineHeight: 1.1, color: C.light, ...rise(title, 40) }}>{scene.title}</div>
      <div style={{ marginTop: 30, fontFamily: FONT_BODY, fontWeight: 500, fontSize: 42, lineHeight: 1.38, color: "rgba(241,245,249,0.88)", ...rise(body, 30) }}>{scene.body}</div>
      {facts.length > 0 && (
        <div style={{ marginTop: 44, display: "flex", gap: 20 }}>
          {facts.map((f, i) => {
            const d = factStart + i * factGap;
            const p = interpolate(frame, [d, d + 14], [0, 1], { easing: easeBrand, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <div key={i} style={{ ...card, flex: 1, padding: "22px 24px", ...rise(p, 40) }}>
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 56, color: C.primary, lineHeight: 1 }}>{f.value}</div>
                <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 28, color: C.light, marginTop: 10, lineHeight: 1.25 }}>{f.label}</div>
              </div>
            );
          })}
        </div>
      )}
    </Stage>
  );
};
