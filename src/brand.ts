import { Easing, staticFile } from "remotion";

// From YNK_Reel_Assets/05_Brand_Kit/brand_tokens.json
export const C = {
  primary: "#29B5E8",
  secondary: "#5CCEF5",
  accent: "#FBBF24",
  dark: "#0B1120",
  light: "#F1F5F9",
  surface: "#131C31",
  muted: "#94A3B8",
  alert: "#F87171",
  deep: "#1A8BB5",
  teal: "#06B6D4",
  subtle: "#64748B",
};

export const FONT_HEAD = "Montserrat, 'Helvetica Neue', Helvetica, Arial, sans-serif";
export const FONT_BODY = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";
export const RADIUS = 12;

// 9:16 safe zone (px): keep text clear of platform UI
export const SAFE = { top: 220, bottom: 380, left: 60, right: 120 };

export const easeBrand = Easing.bezier(0.16, 1, 0.3, 1);
export const easePop = Easing.bezier(0.34, 1.56, 0.64, 1);

export const icon = (name: string) => staticFile(`brand/icons/${name}.svg`);
export const brandFile = (path: string) => staticFile(`brand/${path}`);

export const card = {
  background: "linear-gradient(rgba(255,255,255,0.05), rgba(255,255,255,0.016)), #131C31",
  border: `2px solid rgba(41,181,232,0.3)`,
  borderRadius: RADIUS,
} as const;

export const EVIDENCE_STYLE = {
  observed: { label: "OBSERVED", color: C.primary, solid: true },
  projected: { label: "PROJECTED", color: C.primary, solid: false },
  committed: { label: "COMMITTED", color: C.accent, solid: true },
  scenario: { label: "SCENARIO", color: C.muted, solid: false },
} as const;
