import { useId, useRef } from "react";
import { useI18n } from "../../i18n/I18n.tsx";
import { HeaderAction, SettingsIcon } from "../../ui/HeaderAction.tsx";
import { VoiceSettings } from "./VoiceSettings.tsx";
import type { Speech } from "./useSpeech.ts";

export function SiteSettings({ speech }: { speech: Speech }) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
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
              <button type="button" aria-current="page">
                <span aria-hidden="true">♫</span>
                {t("Voice settings")}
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
            <p className="settings-description">
              {t(
                "Saved in this browser and applied to every pronunciation player.",
              )}
            </p>
            <VoiceSettings speech={speech} />
          </div>
        </div>
      </dialog>
    </>
  );
}
