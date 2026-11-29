import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT_HEAD } from "../brand";
import type { Word } from "../types";

type Page = { words: Word[]; start: number; end: number };

const MAX_WORDS = 4;
const MAX_CHARS = 22;

/** Split words into short caption "pages": up to 4 words, breaking at punctuation and scene changes. */
const paginate = (words: Word[]): Page[] => {
  const pages: Page[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) pages.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  words.forEach((w, i) => {
    const chars = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    if (cur.length && (cur.length >= MAX_WORDS || chars > MAX_CHARS || cur[0].scene !== w.scene)) flush();
    cur.push(w);
    const next = words[i + 1];
    if (/[.!?,:;]$/.test(w.text) || !next || next.start - w.end > 0.5) flush();
  });
  return pages;
};

/** Word-by-word captions (caption_box_dark.svg style) with the spoken word in amber. */
export const Captions: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pages = useMemo(() => paginate(words), [words]);
  const idx = pages.findIndex((p, i) => t >= p.start - 0.05 && t < (pages[i + 1]?.start ?? p.end + 0.6) && t < p.end + 0.6);
  if (idx < 0) return null;
  const page = pages[idx];
  const since = (t - page.start) * fps;
  const enter = Math.min(1, Math.max(0, since / 5));

  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 470, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          padding: "20px 34px",
          borderRadius: 12,
          background: "rgba(11,17,32,0.82)",
          border: "2px solid rgba(41,181,232,0.3)",
          boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
          transform: `scale(${0.92 + 0.08 * enter})`,
          opacity: enter,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 18px",
          maxWidth: 900,
        }}
      >
        {page.words.map((w, i) => {
          const next = page.words[i + 1];
          const active = t >= w.start - 0.03 && t < (next ? next.start - 0.03 : w.end + 0.15);
          const spoken = t >= w.start - 0.03;
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT_HEAD,
                fontWeight: 800,
                fontSize: 64,
                lineHeight: 1.2,
                color: active ? C.accent : spoken ? C.light : "rgba(241,245,249,0.55)",
                transform: active ? "scale(1.06)" : "none",
                display: "inline-block",
                textShadow: active ? "0 0 24px rgba(251,191,36,0.45)" : "none",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
