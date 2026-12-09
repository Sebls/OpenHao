export const speechPreferenceKey = "reader.speech.v1";
export const speakingRates = [0.7, 0.8, 1];
export interface SpeechPreferences {
  voiceURI: string;
  rate: number;
}
export function parseSpeechPreferences(
  value: string | null,
): SpeechPreferences {
  let saved: Partial<SpeechPreferences> | null = null;
  try {
    saved = JSON.parse(value || "null");
  } catch {
    /* Use defaults. */
  }
  return {
    voiceURI: typeof saved?.voiceURI === "string" ? saved.voiceURI : "",
    rate:
      typeof saved?.rate === "number" && speakingRates.includes(saved.rate)
        ? saved.rate
        : 0.8,
  };
}

/** Keep speech offline; prefer mainland Mandarin regardless of OS voice order. */
export function mandarinVoices<
  T extends Pick<SpeechSynthesisVoice, "voiceURI" | "lang" | "localService">,
>(voices: T[]): T[] {
  const rank = (voice: T) =>
    /^(?:zh[-_](CN|Hans)|cmn[-_](CN|Hans))(?:[-_]|$)/i.test(voice.lang)
      ? 0
      : /^(?:zh|cmn)[-_]SG(?:[-_]|$)/i.test(voice.lang)
        ? 1
        : 2;
  return voices
    .filter(
      (v) =>
        v.localService &&
        /^(zh(?:[-_](CN|TW|SG|Hans|Hant)(?:[-_].*)?)?|cmn(?:[-_].*)?)$/i.test(
          v.lang,
        ),
    )
    .sort((a, b) => rank(a) - rank(b))
    .filter(
      (voice, index, list) =>
        list.findIndex((v) => v.voiceURI === voice.voiceURI) === index,
    );
}
