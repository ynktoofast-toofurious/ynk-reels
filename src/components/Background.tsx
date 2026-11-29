import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { brandFile, C } from "../brand";

/** bg_grid_dark + slow-drifting cyan/amber glows + light leak + vignette, all from the asset library. */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / durationInFrames;
  return (
    <AbsoluteFill style={{ backgroundColor: C.dark }}>
      <Img src={brandFile("bg/bg_grid_dark_9x16.svg")} style={{ width: "100%", height: "100%", opacity: 0.9 }} />
      <Img
        src={brandFile("bg/overlay_glow_primary_1024.png")}
        style={{
          position: "absolute",
          width: 1300,
          left: interpolate(t, [0, 1], [-520, -300]),
          top: interpolate(t, [0, 1], [-560, -380]),
          opacity: 0.75,
        }}
      />
      <Img
        src={brandFile("bg/overlay_glow_accent_1024.png")}
        style={{
          position: "absolute",
          width: 1100,
          right: interpolate(t, [0, 1], [-640, -460]),
          bottom: interpolate(t, [0, 1], [-200, 40]),
          opacity: 0.22,
        }}
      />
      <Img
        src={brandFile("bg/overlay_light_leak_cyan_9x16.png")}
        style={{ position: "absolute", width: "100%", height: "100%", opacity: 0.12 + 0.06 * Math.sin(frame / 40) }}
      />
      <Img src={brandFile("bg/overlay_vignette_9x16.png")} style={{ position: "absolute", width: "100%", height: "100%", opacity: 0.85 }} />
    </AbsoluteFill>
  );
};
