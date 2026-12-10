import { useId, useRef, useState } from "react";
import { useI18n } from "../../i18n/I18n.tsx";
import { HeaderAction, SettingsIcon } from "../../ui/HeaderAction.tsx";
import { ChineseFontSettings } from "../../ui/ChineseFontSettings.tsx";
import { StudyIcon } from "../../ui/StudyIcon.tsx";
import { VoiceSettings } from "./VoiceSettings.tsx";
import type { Speech } from "./useSpeech.ts";

import type {
  HanziFont,
  HanziFontPreference,
} from "../flashcards/useHanziFont.ts";

export function SiteSettings({
  speech,
  hanziFont,
}: {
  speech: Speech;
  hanziFont: HanziFontPreference;
}) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const [section, setSection] = useState<
    "general" | "voice" | "reader" | "flashcards"
  >("voice");
  const id = useId();
  return (
    <>
      <HeaderAction
        label={t("Settings")}
        className="settings-trigger"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <SettingsIcon />
      </HeaderAction>
      <dialog
        ref={dialog}
        className="site-settings"
        aria-labelledby={id}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="settings-layout">
          <aside className="settings-sidebar">
            <h2 id={id}>{t("Settings")}</h2>
            <nav aria-label={t("Settings sections")}>
              <button
                type="button"
                aria-current={section === "general" ? "page" : undefined}
                onClick={() => setSection("general")}
              >
                <StudyIcon kind="general" />
                {t("General")}
              </button>
              <button
                type="button"
                aria-current={section === "voice" ? "page" : undefined}
                onClick={() => setSection("voice")}
              >
                <StudyIcon kind="voice" />
                {t("Voice settings")}
              </button>
              <button
                type="button"
                aria-current={section === "reader" ? "page" : undefined}
                onClick={() => setSection("reader")}
              >
                <StudyIcon kind="reader" />
                {t("Reader")}
              </button>
              <button
                type="button"
                aria-current={section === "flashcards" ? "page" : undefined}
                onClick={() => setSection("flashcards")}
              >
                <StudyIcon kind="flashcards" />
                {t("Flashcards")}
              </button>
            </nav>
          </aside>
          <div className="settings-content">
            <button
              type="button"
              className="settings-close icon-control"
              aria-label={t("Close settings")}
              onClick={() => dialog.current?.close()}
            >
              <span aria-hidden="true">✕</span>
            </button>
            <div hidden={section !== "general"}>
              <ChineseFontSettings />
            </div>
            {section === "general" ? null : section === "voice" ? (
              <>
                <p className="settings-description">
                  {t(
                    "Saved in this browser and applied to every pronunciation player.",
                  )}
                </p>
                <VoiceSettings speech={speech} />
              </>
            ) : (
              <section
                aria-label={t(section === "reader" ? "Reader" : "Flashcards")}
              >
                <h3>{t(section === "reader" ? "Reader" : "Flashcards")}</h3>
                <p>
                  {t(
                    section === "reader"
                      ? "Choose how pronunciation plays when you open a character, word, or phrase."
                      : "Choose how pronunciation plays when you open a new card.",
                  )}
                </p>
                <label htmlFor={`${id}-autoplay`}>
                  {t(
                    section === "reader"
                      ? "Reader pronunciation"
                      : "Flashcard pronunciation",
                  )}
                </label>
                <select
                  id={`${id}-autoplay`}
                  value={
                    (
                      section === "reader"
                        ? speech.readerAutoplay
                        : speech.flashcardAutoplay
                    )
                      ? "auto"
                      : "manual"
                  }
                  onChange={(event) =>
                    (section === "reader"
                      ? speech.setReaderAutoplay
                      : speech.setFlashcardAutoplay)(
                      event.target.value === "auto",
                    )
                  }
                >
                  <option value="auto">
                    {t(
                      section === "reader"
                        ? "Play automatically on each new selection"
                        : "Play automatically on each new card",
                    )}
                  </option>
                  <option value="manual">{t("Play manually")}</option>
                </select>
                {section === "flashcards" && (
                  <>
                    <label htmlFor={`${id}-hanzi-font`}>
                      {t("Hanzi font")}
                    </label>
                    <select
                      id={`${id}-hanzi-font`}
                      value={hanziFont.font}
                      onChange={(event) =>
                        hanziFont.changeFont(event.target.value as HanziFont)
                      }
                    >
                      <option value="site">{t("Site default")}</option>
                      <option value="system">{t("System default")}</option>
                      <option value="strokes">{t("Stroke-order style")}</option>
                    </select>
                    <p className="settings-description">
                      {t(
                        "Applies to Hanzi on both sides of flashcards. Stroke-order style uses the same character shapes as stroke diagrams, with the site font as a fallback.",
                      )}
                    </p>
                    {!hanziFont.saved && (
                      <p role="status">
                        {t(
                          "The Hanzi font applies to this session only because browser storage is unavailable.",
                        )}
                      </p>
                    )}
                  </>
                )}
                {!speech.preferencesSaved && (
                  <p role="status">
                    {t(
                      "Voice preferences apply to this session only because browser storage is unavailable.",
                    )}
                  </p>
                )}
              </section>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
