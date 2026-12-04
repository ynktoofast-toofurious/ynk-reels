import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useVideoConfig } from "remotion";
import { Background } from "./components/Background";
import { Captions } from "./components/Captions";
import { Header } from "./components/Header";
import { SourceLine } from "./components/SourceLine";
import { BarsScene } from "./scenes/BarsScene";
import { CompareScene } from "./scenes/CompareScene";
import { ContextScene } from "./scenes/ContextScene";
import { CtaScene } from "./scenes/CtaScene";
import { HookScene } from "./scenes/HookScene";
import { PointsScene } from "./scenes/PointsScene";
import { StatScene } from "./scenes/StatScene";
import { TimelineScene } from "./scenes/TimelineScene";
import { LangContext } from "./i18n";
import type { Captions as CaptionsData, Reel as ReelData, ReelProps, Scene } from "./types";

export type ReelData_ = { reel: ReelData; captions: CaptionsData; music: string | null };
export type FullProps = ReelProps & { data?: ReelData_ };

const SCENES: Record<Scene["type"], React.FC<any>> = {
  hook: HookScene,
  stat: StatScene,
  bars: BarsScene,
  compare: CompareScene,
  timeline: TimelineScene,
  points: PointsScene,
  context: ContextScene,
  cta: CtaScene,
};

const useFontsReady = () => {
  const [handle] = useState(() => delayRender("Loading Montserrat + Inter"));
  useEffect(() => {
    Promise.all(
      ["900 40px Montserrat", "800 40px Montserrat", "700 40px Montserrat", "600 40px Inter", "500 40px Inter"].map((f) => document.fonts.load(f)),
    ).finally(() => continueRender(handle));
  }, [handle]);
};

export const Reel: React.FC<FullProps> = ({ reelId, data, showCaptions, musicVolume }) => {
  useFontsReady();
  const { fps } = useVideoConfig();
  if (!data) return <AbsoluteFill style={{ background: "#0B1120" }} />;
  const { reel, captions, music } = data;
  const timing = new Map(captions.scenes.map((s) => [s.id, s]));

  return (
    <LangContext.Provider value={reel.lang ?? "en"}>
    <AbsoluteFill>
      <Background />
      <Header type={reel.article.type} date={reel.article.date} />
      {reel.scenes.map((scene) => {
        const t = timing.get(scene.id);
        if (!t) return null;
        const from = Math.round(t.from * fps);
        const dur = Math.max(1, Math.round(t.to * fps) - from);
        const Comp = SCENES[scene.type];
        const words = captions.words.filter((w) => w.scene === scene.id);
        return (
          <Sequence key={scene.id} from={from} durationInFrames={dur} name={`${scene.type}: ${scene.id}`}>
            <Comp scene={scene} words={words} start={t.from} durationInFrames={dur} />
            <SourceLine text={scene.source} />
          </Sequence>
        );
      })}
      {showCaptions && <Captions words={captions.words} />}
      <Audio src={staticFile(`reels/${reelId}/${captions.audio}`)} />
      {music && <Audio src={staticFile(music)} volume={musicVolume} loop />}
    </AbsoluteFill>
    </LangContext.Provider>
  );
};
