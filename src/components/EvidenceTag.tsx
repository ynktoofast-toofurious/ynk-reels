import React from "react";
import { C, EVIDENCE_STYLE, FONT_HEAD } from "../brand";
import type { Evidence } from "../types";
import { useT } from "../i18n";

/** React version of tag_evidence_*.svg from the asset library. */
export const EvidenceTag: React.FC<{ kind: Evidence; scale?: number; style?: React.CSSProperties }> = ({ kind, scale = 1, style }) => {
  const s = EVIDENCE_STYLE[kind];
  const T = useT();
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14 * scale,
        padding: `${10 * scale}px ${22 * scale}px`,
        borderRadius: 12 * scale,
        border: `${3 * scale}px ${s.solid ? "solid" : "dashed"} ${s.color}`,
        background: s.solid ? (kind === "observed" ? s.color : "rgba(251,191,36,0.08)") : "rgba(11,17,32,0.6)",
        color: s.solid && kind === "observed" ? C.dark : s.color,
        fontFamily: FONT_HEAD,
        fontWeight: 800,
        fontSize: 26 * scale,
        letterSpacing: 3 * scale,
        ...style,
      }}
    >
      <span
        style={{
          width: 18 * scale,
          height: 18 * scale,
          borderRadius: "50%",
          background: s.solid ? (kind === "observed" ? C.dark : s.color) : "transparent",
          border: s.solid ? "none" : `${3 * scale}px solid ${s.color}`,
        }}
      />
      {T.evidence[kind] ?? s.label}
    </div>
  );
};
