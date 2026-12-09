import { useState } from "react";

export type HanziFont = "site" | "system" | "strokes";
const preferenceKey = "openhao.flashcards.hanzi-font.v1";

export function useHanziFont() {
  const [font, setFont] = useState<HanziFont>(() => {
    try {
      const saved = localStorage.getItem(preferenceKey);
      return saved === "system" || saved === "strokes" ? saved : "site";
    } catch {
      return "site";
    }
  });
  const [saved, setSaved] = useState(true);
  function changeFont(value: HanziFont) {
    setFont(value);
    try {
      localStorage.setItem(preferenceKey, value);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }
  return { font, changeFont, saved };
}

export type HanziFontPreference = ReturnType<typeof useHanziFont>;
