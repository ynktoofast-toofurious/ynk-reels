import React from "react";
import { C, FONT_BODY, SAFE } from "../brand";
import { useEnter } from "./anim";
import { useT } from "../i18n";

/** source_citation_badge.svg style footer, sits just above the bottom safe zone. */
export const SourceLine: React.FC<{ text?: string }> = ({ text }) => {
  const p = useEnter(10, 18);
  const T = useT();
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        bottom: SAFE.bottom + 6,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 18px",
        borderRadius: 12,
        border: "2px solid rgba(41,181,232,0.3)",
        background: "rgba(19,28,49,0.85)",
        fontFamily: FONT_BODY,
        fontWeight: 500,
        fontSize: 24,
        color: C.muted,
        opacity: p,
      }}
    >
      <span style={{ color: C.primary, fontWeight: 600 }}>{T.source}</span>
      {text}
    </div>
  );
};
