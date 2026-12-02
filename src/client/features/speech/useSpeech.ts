import { useI18n } from "../../i18n/I18n.tsx";
import type { MessageKey } from "../../i18n/en.ts";
import { useEffect, useRef, useState } from "react";

const preferenceKey = "reader.speech.v1";
function readPreferences(): { voiceURI: string; rate: number } {
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) || "null");
    return {
      voiceURI: typeof saved?.voiceURI === "string" ? saved.voiceURI : "",
      rate: [0.7, 0.8, 1].includes(saved?.rate) ? saved.rate : 0.8,
    };
  } catch {
    return { voiceURI: "", rate: 0.8 };
  }
}

export function useSpeech() {
  const { t } = useI18n();
  const [preferences, setPreferences] = useState(readPreferences);
  const [saved, setSaved] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]),
    [status, setStatus] = useState<MessageKey | "">(""),
    [verifiedVoice, setVerifiedVoice] = useState<string | null>(null),
    [activeText, setActiveText] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    utteranceId = useRef(0);
  const voice =
    voices.find((v) => v.voiceURI === preferences.voiceURI) ?? voices[0];
  const voiceURI = voice?.voiceURI;
  function refreshVoices() {
    setVoices(
      window.speechSynthesis
        ?.getVoices()
        .filter(
          (v) =>
            v.localService &&
            /^zh[-_](CN|TW|SG|Hans|Hant)(?:[-_]|$)/i.test(v.lang),
        ) ?? [],
    );
  }
  useEffect(() => {
    if (!window.speechSynthesis) return;
    refreshVoices();
    speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    return () => {
      utteranceId.current++;
      speechSynthesis.removeEventListener("voiceschanged", refreshVoices);
      speechSynthesis.cancel();
      clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    // A changed device voice must pass playback again before listening practice.
    utteranceId.current++;
    window.speechSynthesis?.cancel();
    clearTimeout(timer.current);
    setActiveText(null);
    setStatus("");
    setVerifiedVoice(null);
  }, [voiceURI]);
  function stop() {
    utteranceId.current++;
    clearTimeout(timer.current);
    window.speechSynthesis?.cancel();
    setActiveText(null);
    setStatus("Stopped");
  }
  function changePreferences(next: typeof preferences) {
    stop();
    setPreferences(next);
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(next));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }
  function speak(text: string) {
    if (!voice) return;
    stop();
    const id = utteranceId.current,
      utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = preferences.rate;
    setActiveText(text);
    setStatus("Starting pronunciation…");
    utterance.onstart = () => {
      if (id !== utteranceId.current) return;
      setStatus("Playing");
      clearTimeout(timer.current);
    };
    utterance.onend = () => {
      if (id !== utteranceId.current) return;
      setActiveText(null);
      setStatus("Finished");
      setVerifiedVoice(voice.voiceURI);
      clearTimeout(timer.current);
    };
    utterance.onerror = () => {
      if (id !== utteranceId.current) return;
      setActiveText(null);
      setStatus("Audio could not play. Try again.");
      setVerifiedVoice(null);
      clearTimeout(timer.current);
    };
    timer.current = setTimeout(() => {
      if (id !== utteranceId.current) return;
      stop();
      setStatus("Audio could not play. Try again.");
      setVerifiedVoice(null);
    }, 12000);
    speechSynthesis.speak(utterance);
  }
  return {
    available: voices.length > 0,
    voiceName: voice?.name,
    voices,
    selectedVoiceURI: preferences.voiceURI,
    voiceMissing:
      !!preferences.voiceURI &&
      !voices.some((v) => v.voiceURI === preferences.voiceURI),
    selectVoice: (uri: string) => {
      if (uri && !voices.some((v) => v.voiceURI === uri)) return;
      changePreferences({ ...preferences, voiceURI: uri });
      setVerifiedVoice(null);
    },
    rate: preferences.rate,
    setRate: (rate: number) => {
      if ([0.7, 0.8, 1].includes(rate))
        changePreferences({ ...preferences, rate });
    },
    preferencesSaved: saved,
    refreshVoices,
    working: !!voice && verifiedVoice === voice.voiceURI,
    activeText,
    failed: status === "Audio could not play. Try again.",
    status: status ? t(status) : "",
    speak,
    stop,
  };
}

export type Speech = ReturnType<typeof useSpeech>;
