import test from "node:test";
import assert from "node:assert/strict";
import { learningDetailsMarkdown } from "../src/client/features/learning-details/markdown.ts";

function fixture() {
  const entry = {
    id: "word",
    kind: "word",
    form: "你好",
    meaning: "hello *in context*",
    reviewStatus: "reviewed",
    pronunciations: [
      { system: "pinyin", value: "nǐ hǎo", reviewStatus: "reviewed" },
      { system: "ipa", value: "[ni²¹⁴ xɑʊ²¹⁴]", reviewStatus: "reviewed" },
      { system: "other", value: "DRAFT_READING", reviewStatus: "draft" },
    ],
    pronunciationNote: "Spoken: ní hǎo.",
    explanation: "A greeting.",
    grammar: "Use with another person.",
    constituentIds: ["you", "missing"],
  };
  return {
    entry,
    content: {
      entries: { entries: [{ id: "you", form: "你", meaning: "you" }] },
      layout: {
        lines: [
          { start: 0, end: 4, exactText: "甲：你好" },
          { start: 5, end: 9, exactText: "乙：你好" },
        ],
      },
    },
    active: { anchors: [{ start: 7, end: 9, exactText: "你好" }] },
    reference: "lesson:p0001:annotation:second@r3",
    language: "en",
  };
}

test("Markdown export includes collapsed information, contextual source and correction identity", () => {
  const input = fixture();
  const before = structuredClone(input);
  const markdown = learningDetailsMarkdown(input);
  assert.match(markdown, /^# 你好\n/);
  assert.ok(markdown.includes("hello \\*in context\\*"));
  for (const text of [
    "Pinyin: nǐ hǎo",
    "Phonetic transcription · IPA:",
    "Spoken: ní hǎo.",
    "A greeting.",
    "## How it works",
    "Use with another person.",
    "## Explore the parts",
    "- 你: you",
    "## Pitch guide",
    "Tone 3",
    "> 乙：你好",
    input.reference,
  ])
    assert.ok(markdown.includes(text), text);
  assert.doesNotMatch(markdown, /DRAFT_READING|甲：你好|undefined|missing/);
  assert.deepEqual(input, before);
});

test("Markdown export includes localized character history and its source links", () => {
  const input = fixture();
  input.language = "fr";
  input.history = {
    characters: ["你"],
    meaning: "A person.",
    forms: [{ label: "Clerical", period: "Western Han" }],
    origin: {
      text: "Prepared history explanation.",
      sources: [{ label: "Dictionary", url: "https://example.com/character" }],
    },
  };
  const markdown = learningDetailsMarkdown(input);
  for (const text of [
    "## Histoire du caractère",
    "Prepared history explanation.",
    "https://example.com/character",
    "## Référence source",
    "## Dans le document original",
  ])
    assert.ok(markdown.includes(text), text);
  assert.doesNotMatch(markdown, /assetPath|\.svg|Practise writing/);
});

test("minimal entries omit absent sections and export Unicode source quotes across lines", () => {
  const input = fixture();
  input.entry = {
    id: "minimal",
    kind: "character",
    form: "𠮷",
    meaning: "name",
    reviewStatus: "reviewed",
    pronunciations: [],
  };
  input.active.anchors = [{ start: 2, end: 8, exactText: "fallback" }];
  const markdown = learningDetailsMarkdown(input);
  assert.match(markdown, /^# 𠮷\n/);
  assert.ok(markdown.includes("> 甲：你好\n> 乙：你好"));
  assert.doesNotMatch(
    markdown,
    /Pitch guide|Explore the parts|How it works|Character history|undefined|fallback/,
  );
  input.content.layout.lines = [];
  assert.ok(learningDetailsMarkdown(input).includes("> fallback"));
});
