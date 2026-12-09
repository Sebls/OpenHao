import { useId } from "react";
import { useI18n } from "../../i18n/I18n.tsx";
import { speakingRates } from "./preferences.ts";
import type { Speech } from "./useSpeech.ts";

const preview = "你好！我是学生。你呢？";

export function VoiceSettings({ speech }: { speech: Speech }) {
  const { t } = useI18n();
  const id = useId();
  const previewing = speech.activeText === preview;
  return (
    <section className="voice-settings" aria-label={t("Voice settings")}>
      <h3>{t("Voice settings")}</h3>
      <label htmlFor={`${id}-voice`}>{t("Mandarin voice")}</label>
      <select
        id={`${id}-voice`}
        value={speech.selectedVoiceURI}
        disabled={!speech.available}
        onChange={(event) => speech.selectVoice(event.target.value)}
      >
        <option value="">{t("Automatic (prefer mainland Mandarin)")}</option>
        {speech.voiceMissing && (
          <option value={speech.selectedVoiceURI}>
            {t("Saved voice unavailable")}
          </option>
        )}
        {speech.voices.map((voice) => (
          <option key={voice.voiceURI} value={voice.voiceURI}>
            {voice.name} · {voice.lang}
          </option>
        ))}
      </select>
      {speech.available && (
        <p>{t("Current voice: {voice}", { voice: speech.voiceName })}</p>
      )}
      {speech.voiceMissing && (
        <p role="status">
          {t(
            "Your saved voice is unavailable. Using the preferred local Mandarin voice for now.",
          )}
        </p>
      )}
      {!speech.available && (
        <p>
          {t(
            "Pronunciation is unavailable. A Mandarin voice on your device is needed.",
          )}
        </p>
      )}
      <label htmlFor={`${id}-rate`}>{t("Speaking speed")}</label>
      <select
        id={`${id}-rate`}
        value={speech.rate}
        onChange={(event) => speech.setRate(Number(event.target.value))}
      >
        {speakingRates.map((rate) => (
          <option key={rate} value={rate}>
            {Math.round(rate * 100)}%
          </option>
        ))}
      </select>
      <div className="voice-settings-actions">
        <button
          type="button"
          disabled={!speech.available}
          onClick={() => (previewing ? speech.stop() : speech.speak(preview))}
        >
          {t(previewing ? "Stop preview" : "Preview voice")}
        </button>
        <button type="button" onClick={speech.refreshVoices}>
          {t("Refresh voices")}
        </button>
      </div>
      <p lang="zh-CN">{preview}</p>
      <p role="status">{speech.status}</p>
      {!speech.preferencesSaved && (
        <p role="status">
          {t(
            "Voice preferences apply to this session only because browser storage is unavailable.",
          )}
        </p>
      )}
      <p>
        {t(
          "Only local Mandarin voices are listed. Automatic selection prefers mainland Mandarin (zh-CN).",
        )}
      </p>
      <p>
        {t(
          "On Mac, add Chinese voices in System Settings → Accessibility → Read & Speak (Spoken Content on older versions). Then refresh voices or reopen your browser.",
        )}
      </p>
    </section>
  );
}
