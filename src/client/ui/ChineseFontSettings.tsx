import { useEffect, useId, useState } from "react";
import { useI18n } from "../i18n/I18n.tsx";

import type { CSSProperties } from "react";
import { ChineseText } from "./ChineseText.tsx";
import {
  chineseTypographyKey as preferenceKey,
  chineseFonts as fonts,
  chineseSizes,
  chineseWeights,
  parseChineseTypography,
  type ChineseTypography,
} from "./chineseTypography.ts";
const labels = {
  default: "Site default",
  kai: "Kaiti · brush-style strokes",
  song: "Songti · print style",
  hei: "Heiti · simple sans serif",
} as const;

export function ChineseFontSettings() {
  const { t } = useI18n();
  const id = useId();
  const [font, setFont] = useState<ChineseTypography>(() => {
    try {
      return parseChineseTypography(localStorage.getItem(preferenceKey));
    } catch {
      return parseChineseTypography(null);
    }
  });
  const [draft, setDraft] = useState<ChineseTypography>(font);
  const [saved, setSaved] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.chineseFont = font.font;
    document.documentElement.style.setProperty(
      "--chinese-size",
      String(font.size / 100),
    );
    document.documentElement.style.setProperty(
      "--chinese-synthesis",
      font.weight === "default" ? "none" : "weight",
    );
    document.documentElement.style.setProperty(
      "--chinese-weight",
      font.weight === "default" ? "inherit" : font.weight,
    );
  }, [font]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== preferenceKey && event.key !== null) return;
      const next = parseChineseTypography(event.newValue);
      setFont(next);
      setDraft(next);
      setSaved(true);
      setConfirmed(false);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return (
    <section aria-label={t("General")}>
      <h3>{t("General")}</h3>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setFont(draft);
          try {
            localStorage.setItem(preferenceKey, JSON.stringify(draft));
            setSaved(true);
          } catch {
            setSaved(false);
          }
          setConfirmed(true);
        }}
      >
        <label htmlFor={id}>{t("Chinese font")}</label>
        <select
          id={id}
          value={draft.font}
          onChange={(event) => {
            setDraft({
              ...draft,
              font:
                fonts.find((value) => value === event.target.value) ??
                "default",
            });
            setConfirmed(false);
          }}
        >
          {fonts.map((value) => (
            <option key={value} value={value}>
              {t(labels[value])}
            </option>
          ))}
        </select>
        <div className="chinese-typography-controls">
          <div>
            <label htmlFor={`${id}-size`}>{t("Chinese font size")}</label>
            <select
              id={`${id}-size`}
              value={draft.size}
              onChange={(event) => {
                setDraft({
                  ...draft,
                  size:
                    chineseSizes.find(
                      (size) => size === Number(event.target.value),
                    ) ?? 100,
                });
                setConfirmed(false);
              }}
            >
              {chineseSizes.map((size) => (
                <option key={size} value={size}>
                  {size}%
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-weight`}>{t("Chinese font weight")}</label>
            <select
              id={`${id}-weight`}
              value={draft.weight}
              onChange={(event) => {
                setDraft({
                  ...draft,
                  weight:
                    chineseWeights.find(
                      (weight) => weight === event.target.value,
                    ) ?? "default",
                });
                setConfirmed(false);
              }}
            >
              <option value="default">{t("Site default")}</option>
              <option value="400">{t("Regular")}</option>
              <option value="700">{t("Bold")}</option>
            </select>
          </div>
        </div>
        <p>
          {t(
            "Preview the selected font, then save to apply it across the site. Latin text and the OpenHao logo stay unchanged.",
          )}
        </p>
        <div className="chinese-font-sample" aria-label={t("Font preview")}>
          <h4>{t(labels[draft.font])}</h4>
          <p
            lang="zh-CN"
            data-font-preview={draft.font}
            style={
              {
                "--chinese-size": draft.size / 100,
                "--chinese-synthesis":
                  draft.weight === "default" ? "none" : "weight",
                "--chinese-weight":
                  draft.weight === "default" ? "400" : draft.weight,
              } as CSSProperties
            }
          >
            <ChineseText text="你好！我是学生。" />
            <br />
            <ChineseText text="学习中文 · 永 人 心 语" />
          </p>
        </div>
        <div className="font-save-actions">
          <button
            type="submit"
            className="primary"
            disabled={
              draft.font === font.font &&
              draft.size === font.size &&
              draft.weight === font.weight &&
              saved
            }
          >
            {t("Save configuration")}
          </button>
          {confirmed && saved && (
            <span role="status">{t("Configuration saved")}</span>
          )}
        </div>
      </form>
      <p>
        {t(
          "These fonts use local system families: Kaiti SC, Songti SC, and Heiti SC. Other devices use the closest available fallback.",
        )}
      </p>
      {!saved && (
        <p role="status">
          {t(
            "The Chinese font applies to this session only because browser storage is unavailable.",
          )}
        </p>
      )}
    </section>
  );
}
