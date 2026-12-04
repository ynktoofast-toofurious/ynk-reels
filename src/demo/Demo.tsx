import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { brandFile, C, FONT_BODY, FONT_HEAD } from "../brand";
import { usePop, useEnter, rise } from "../components/anim";

/**
 * Silent 16:9 product demo: a screen recording (public/demos/<id>.mp4) with a fade in
 * and a YNK end card. No narration, no captions.
 */
export type DemoProps = { demoId: string; seconds: number; url: string };
export const END_CARD_SECONDS = 3.5;

const EndCard: React.FC<{ url: string }> = ({ url }) => {
  const frame = useCurrentFrame();
  const logo = usePop(4);
  const head = useEnter(12);
  const link = usePop(22);
  return (
    <AbsoluteFill style={{ background: C.dark, alignItems: "center", justifyContent: "center", gap: 34, display: "flex", flexDirection: "column", opacity: interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" }) }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(41,181,232,0.22), rgba(11,17,32,0) 55%)" }} />
      <Img src={brandFile("logo/logo_ynk_app_icon.svg")} style={{ width: 220, height: 220, transform: `scale(${logo})`, filter: "drop-shadow(0 0 40px rgba(41,181,232,0.5))" }} />
      <div style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 96, color: C.light, ...rise(head, 30) }}>Start a Project</div>
      <div style={{ padding: "20px 48px", borderRadius: 12, background: C.accent, color: C.dark, fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 46, transform: `scale(${link})` }}>{url}</div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28, color: C.muted, ...rise(head, 20) }}>Intelligence for the Curious</div>
    </AbsoluteFill>
  );
};

export const Demo: React.FC<DemoProps> = ({ demoId, seconds, url }) => {
  const frame = useCurrentFrame();
  const fps = 30;
  const videoFrames = Math.round(seconds * fps);
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: C.dark }}>
      <Sequence durationInFrames={videoFrames}>
        <AbsoluteFill style={{ opacity: fadeIn }}>
          <OffthreadVideo src={staticFile(`demos/${demoId}.mp4`)} muted />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={videoFrames - 10}>
        <EndCard url={url} />
      </Sequence>
    </AbsoluteFill>
  );
};
