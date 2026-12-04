import { createContext, useContext } from "react";
import type { Evidence } from "./types";

/** Fixed on-screen words. A reel picks its language with "lang" in reel.json (default "en"). */
export const STRINGS = {
  en: {
    locale: "en-US",
    tagline: "Intelligence for the Curious",
    followLine: "Follow YNK Tech",
    follow: "Follow",
    source: "Source",
    backstory: "THE BACKSTORY",
    vs: "VS",
    types: { analysis: "ANALYSIS", study: "STUDY", brief: "BRIEF", report: "REPORT" } as Record<string, string>,
    evidence: { observed: "OBSERVED", projected: "PROJECTED", committed: "COMMITTED", scenario: "SCENARIO" } as Record<Evidence, string>,
  },
  fr: {
    locale: "fr-FR",
    tagline: "L'intelligence pour les curieux",
    followLine: "Suivez YNK Tech",
    follow: "Suivre",
    source: "Source",
    backstory: "LE CONTEXTE",
    vs: "VS",
    types: { analysis: "ANALYSE", study: "ÉTUDE", brief: "BRÈVE", report: "RAPPORT" } as Record<string, string>,
    evidence: { observed: "OBSERVÉ", projected: "PROJETÉ", committed: "ENGAGÉ", scenario: "SCÉNARIO" } as Record<Evidence, string>,
  },
};
export type Lang = keyof typeof STRINGS;

export const LangContext = createContext<Lang>("en");
export const useT = () => STRINGS[useContext(LangContext)] ?? STRINGS.en;
