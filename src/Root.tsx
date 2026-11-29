import React from "react";
import { CalculateMetadataFunction, Composition, staticFile } from "remotion";
import { FullProps, Reel } from "./Reel";

const FPS = 30;
const TAIL_SECONDS = 0.8; // hold the end card a beat after the last word

const calculateMetadata: CalculateMetadataFunction<FullProps> = async ({ props }) => {
  const base = `reels/${props.reelId}`;
  const [reel, captions] = await Promise.all([
    fetch(staticFile(`${base}/reel.json`)).then((r) => r.json()),
    fetch(staticFile(`${base}/captions.json`)).then((r) => {
      if (!r.ok) throw new Error(`Missing ${base}/captions.json. Run: python pipeline/align_captions.py --reel ${props.reelId}`);
      return r.json();
    }),
  ]);
  // Optional background music: a file under public/, e.g. "reels/<id>/music.mp3" (scripts/render.mjs sets it if present).
  const music = props.music ?? null;
  return {
    durationInFrames: Math.ceil((captions.duration + TAIL_SECONDS) * FPS),
    props: { ...props, data: { reel, captions, music } },
  };
};

export const Root: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS * 60}
    defaultProps={{ reelId: "lobito-corridor", showCaptions: true, music: null, musicVolume: 0.12 } as FullProps}
    calculateMetadata={calculateMetadata}
  />
);
