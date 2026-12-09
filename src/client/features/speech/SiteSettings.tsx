import { useId, useRef, useState } from "react";
import { useI18n } from "../../i18n/I18n.tsx";
import { HeaderAction, SettingsIcon } from "../../ui/HeaderAction.tsx";
import { VoiceSettings } from "./VoiceSettings.tsx";
import type { Speech } from "./useSpeech.ts";

export function SiteSettings({ speech }: { speech: Speech }) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const [section, setSection] = useState<"voice" | "reader" | "flashcards">(
    "voice",
  );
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
                aria-current={section === "voice" ? "page" : undefined}
                onClick={() => setSection("voice")}
              >
                <span aria-hidden="true">♫</span>
                {t("Voice settings")}
              </button>
              <button
                type="button"
                aria-current={section === "reader" ? "page" : undefined}
                onClick={() => setSection("reader")}
              >
                <span aria-hidden="true">▥</span>
                {t("Reader")}
              </button>
              <button
                type="button"
                aria-current={section === "flashcards" ? "page" : undefined}
                onClick={() => setSection("flashcards")}
              >
                <span aria-hidden="true">▤</span>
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
            {section === "voice" ? (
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
