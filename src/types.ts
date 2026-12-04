export type Evidence = "observed" | "projected" | "committed" | "scenario";

type Base = { id: string; narration: string; source?: string };

export type HookScene = Base & { type: "hook"; kicker: string; title: string; highlight?: string; icon: string };
export type StatScene = Base & {
  type: "stat"; value: string; label: string; icon: string; evidence: Evidence;
  secondary?: { value: string; label: string } | null;
};
export type BarsScene = Base & {
  type: "bars"; title: string; unit: string; note?: string;
  bars: { label: string; value: number; display: string; status: Evidence }[];
};
export type CompareScene = Base & {
  type: "compare"; title: string;
  left: { value: string; label: string; status: Evidence };
  right: { value: string; label: string; status: Evidence };
};
export type TimelineScene = Base & { type: "timeline"; title: string; evidence?: Evidence; steps: { label: string; text: string }[] };
export type PointsScene = Base & { type: "points"; title: string; items: { icon: string; text: string }[] };
export type ContextScene = Base & {
  type: "context"; kicker?: string; title: string; body: string; icon: string;
  facts?: { value: string; label: string }[] | null;
};
export type CtaScene = Base & { type: "cta"; headline: string; url: string };

export type Scene = HookScene | StatScene | BarsScene | CompareScene | TimelineScene | PointsScene | ContextScene | CtaScene;

export type Reel = {
  id: string;
  lang?: "en" | "fr";
  article: { title: string; url: string; type: string; date: string };
  scenes: Scene[];
};

export type Word = { text: string; scene: string; start: number; end: number };
export type Captions = {
  engine: string;
  audio: string;
  duration: number;
  scenes: { id: string; start: number; end: number; from: number; to: number }[];
  words: Word[];
};

export type ReelProps = { reelId: string; showCaptions: boolean; music: string | null; musicVolume: number };
