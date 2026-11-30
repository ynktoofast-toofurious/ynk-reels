import React from "react";
import { Img, interpolate, useCurrentFrame } from "remotion";
import { brandFile, C, FONT_BODY, FONT_HEAD } from "../brand";
import type { CtaScene as S } from "../types";
import { rise, useEnter, usePop } from "../components/anim";
import { SceneProps, Stage } from "./common";
import { useT } from "../i18n";

/** end_card_9x16.svg, animated. */
export const CtaScene: React.FC<SceneProps<S>> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const T = useT();
  const logo = usePop(0);
  const head = useEnter(8);
  const url = usePop(16);
  const follow = useEnter(26);
  return (
    <Stage durationInFrames={durationInFrames + 8}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 40 }}>
        <Img src={brandFile("logo/logo_ynk_app_icon.svg")} style={{ width: 330, height: 330, transform: `scale(${logo}) rotate(${interpolate(frame, [0, 120], [0, 6])}deg)`, filter: "drop-shadow(0 0 40px rgba(41,181,232,0.5))" }} />
        <div style={{ marginTop: 40, fontFamily: FONT_BODY, fontWeight: 500, fontSize: 36, color: C.muted, ...rise(head, 30) }}>{T.tagline}</div>
        <div style={{ marginTop: 26, fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 92, color: C.light, textAlign: "center", ...rise(head, 40) }}>{scene.headline}</div>
        <div
          style={{
            marginTop: 40,
            padding: "22px 46px",
            borderRadius: 12,
            background: C.accent,
            color: C.dark,
            fontFamily: FONT_HEAD,
            fontWeight: 900,
            fontSize: 56,
            transform: `scale(${url})`,
            boxShadow: "0 0 50px rgba(251,191,36,0.4)",
          }}
        >
          {scene.url}
        </div>
        <div
          style={{
            marginTop: 50,
            display: "flex",
            alignItems: "center",
            gap: 24,
            padding: "18px 22px 18px 34px",
            borderRadius: 12,
            border: "2px solid rgba(41,181,232,0.5)",
            background: "rgba(19,28,49,0.85)",
            ...rise(follow, 30),
          }}
        >
          <span style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 40, color: C.light }}>{T.followLine}</span>
          <span style={{ padding: "10px 26px", borderRadius: 10, background: C.primary, color: C.dark, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 34 }}>{T.follow}</span>
        </div>
      </div>
    </Stage>
  );
};
