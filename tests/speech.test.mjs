import test from "node:test";
import assert from "node:assert/strict";
import {
  mandarinVoices,
  parseSpeechPreferences,
} from "../src/client/features/speech/preferences.ts";

test("speech defaults, existing preferences, and invalid storage", () => {
  const defaults = {
    voiceURI: "",
    rate: 0.7,
    flashcardAutoplay: true,
    readerAutoplay: true,
  };
  for (const raw of [null, "broken", "null", "{}", '{"rate":99}']) {
    assert.deepEqual(parseSpeechPreferences(raw), defaults);
  }
  assert.deepEqual(parseSpeechPreferences('{"voiceURI":"tingting","rate":1}'), {
    ...defaults,
    voiceURI: "tingting",
    rate: 1,
  });
  assert.deepEqual(parseSpeechPreferences('{"readerAutoplay":false}'), {
    ...defaults,
    readerAutoplay: false,
  });
  assert.deepEqual(
    parseSpeechPreferences('{"rate":0.5,"flashcardAutoplay":false}'),
    { ...defaults, rate: 0.5, flashcardAutoplay: false },
  );
});

test("automatic voice prefers mainland Mandarin and falls back to local Mandarin only", () => {
  const voice = (voiceURI, lang, localService = true) => ({
    voiceURI,
    lang,
    localService,
  });
  const tw = voice("tw", "zh-TW"),
    cn = voice("cn", "zh-CN"),
    sg = voice("sg", "zh-SG"),
    hans = voice("hans", "zh_Hans_CN");
  const all = [
    tw,
    voice("en", "en-US"),
    sg,
    voice("cloud", "zh-CN", false),
    cn,
    hans,
    cn,
    voice("cantonese", "zh-HK"),
  ];
  assert.deepEqual(mandarinVoices(all), [cn, hans, sg, tw]);
  assert.deepEqual(mandarinVoices([tw]), [tw]);
  assert.deepEqual(
    mandarinVoices([voice("generic", "zh"), voice("mandarin", "cmn-CN")]).map(
      (v) => v.voiceURI,
    ),
    ["mandarin", "generic"],
  );
  assert.equal(all[0], tw);
});
