import React from "react";
import { Img, interpolate, useCurrentFrame } from "remotion";
import { C, FONT_HEAD, icon } from "../brand";
import type { HookScene as S } from "../types";
import { rise, useEnter, usePop } from "../components/anim";
import { SceneProps, Stage } from "./common";

export const HookScene: React.FC<SceneProps<S>> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const ring = usePop(0);
  const kicker = useEnter(8);
  const words = scene.title.split(" ");
  const hl = new Set((scene.highlight ?? "").split(" ").filter(Boolean));
  const hlStart = scene.highlight ? scene.title.indexOf(scene.highlight) : -1;
  let pos = 0;
  return (
    <Stage durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 30 }}>
        <div
          style={{
            width: 320,
            height: 320,
            borderRadius: "50%",
            border: `4px solid ${C.primary}`,
            boxShadow: `0 0 80px rgba(41,181,232,0.45), inset 0 0 60px rgba(41,181,232,0.25)`,
            background: "rgba(19,28,49,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${ring}) rotate(${interpolate(frame, [0, durationInFrames], [-4, 4])}deg)`,
          }}
        >
          <Img src={icon(scene.icon)} style={{ width: 210, height: 210 }} />
        </div>
        <div
          style={{
            marginTop: 70,
            padding: "14px 30px",
            borderRadius: 12,
            background: C.accent,
            color: C.dark,
            fontFamily: FONT_HEAD,
            fontWeight: 900,
            fontSize: 34,
            letterSpacing: 4,
            textTransform: "uppercase",
            ...rise(kicker, 30),
          }}
        >
          {scene.kicker}
        </div>
        <div style={{ marginTop: 48, textAlign: "center", maxWidth: 960, lineHeight: 1.08 }}>
          {words.map((w, i) => {
            const start = pos;
            pos += w.length + 1;
            const isHl = hlStart >= 0 ? start >= hlStart : hl.has(w);
            const p = enterAt(frame, 16 + i * 3);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  marginRight: 22,
                  fontFamily: FONT_HEAD,
                  fontWeight: 900,
                  fontSize: 96,
                  color: isHl ? C.accent : C.light,
                  ...rise(p, 50),
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};

// Hooks can't run in a loop, so compute the same brand-eased enter inline.
const enterAt = (frame: number, delay: number) =>
  interpolate(frame, [delay, delay + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 4) });
