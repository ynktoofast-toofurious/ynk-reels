import React from "react";
import { Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { brandFile, C, FONT_BODY, FONT_HEAD, SAFE } from "../brand";
import { rise, useEnter } from "./anim";
import { useT } from "../i18n";

const fmtDate = (iso: string, locale: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
};

/** Logo lockup + content-type label (label_content_type_*.svg style) + top progress line. */
export const Header: React.FC<{ type: string; date: string }> = ({ type, date }) => {
  const frame = useCurrentFrame();
  const T = useT();
  const { durationInFrames } = useVideoConfig();
  const p = useEnter(2, 20);
  const isStudy = type === "study";
  const chipColor = type === "analysis" ? C.primary : isStudy ? C.primary : C.accent;
  return (
    <>
      <div style={{ position: "absolute", top: 70, left: SAFE.left, right: SAFE.left, height: 6, borderRadius: 3, background: "rgba(148,163,184,0.18)" }}>
        <div
          style={{
            width: `${interpolate(frame, [0, durationInFrames - 1], [0, 100])}%`,
            height: "100%",
            borderRadius: 3,
            background: `linear-gradient(90deg, ${C.primary}, ${C.secondary})`,
            boxShadow: `0 0 16px ${C.primary}`,
          }}
        />
      </div>
      <div style={{ position: "absolute", top: 110, left: SAFE.left, right: SAFE.left, display: "flex", alignItems: "center", justifyContent: "space-between", ...rise(p, -30) }}>
        <Img src={brandFile("logo/logo_ynk_tech_lockup_primary.svg")} style={{ height: 84 }} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "12px 22px",
            borderRadius: 12,
            border: `2px solid ${chipColor}`,
            background: "rgba(11,17,32,0.7)",
          }}
        >
          <span style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: chipColor }}>{T.types[type] ?? type.toUpperCase()}</span>
          <span style={{ width: 2, height: 26, background: C.muted, opacity: 0.6 }} />
          <span style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 24, color: C.light }}>{fmtDate(date, T.locale)}</span>
        </div>
      </div>
    </>
  );
};
