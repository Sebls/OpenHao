import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { practiceCharacters } from "../src/client/features/practice/characterHelp.ts";

const entry = (id, form, extra = {}) => ({
  id,
  form,
  kind: "character",
  meaning: "SECRET_MEANING",
  explanation: "SECRET_EXPLANATION",
  grammar: "SECRET_GRAMMAR",
  pronunciationNote: "SECRET_NOTE",
  pronunciations: [
    { system: "pinyin", value: "rén", reviewStatus: "reviewed" },
  ],
  reviewStatus: "reviewed",
  ...extra,
});
const page = (entries) => ({
  entries: { entries },
  annotations: { annotations: [] },
  layout: { lines: [] },
});
const question = { pageId: "own", entryIds: ["word"], sourceAnnotationIds: [] };

test("practice character help reuses reviewed library characters and prefers question parts", () => {
  const contextual = entry("part", "行", {
    pronunciations: [
      { system: "pinyin", value: "háng", reviewStatus: "reviewed" },
      { system: "ipa", value: "UNREVIEWED", reviewStatus: "draft" },
    ],
  });
  const own = page([
    entry("other-reading", "行"),
    entry("word", "银行", { kind: "word", constituentIds: ["part"] }),
    contextual,
    entry("unreviewed", "你", { reviewStatus: "draft" }),
  ]);
  const pages = {
    other: page([entry("elsewhere", "行"), entry("person", "人")]),
    own,
  };
  const before = JSON.stringify(pages);
  const characters = practiceCharacters(question, pages);
  assert.equal(characters.get("行").entry.id, "part");
  assert.equal(characters.get("行").entry.pronunciations.length, 1);
  assert.equal(characters.get("人").entry.id, "person");
  assert.equal(characters.has("银行"), false);
  assert.equal(characters.has("你"), false);
  assert.equal(characters.has("好"), false);
  assert.equal(JSON.stringify(pages), before);
});

test("practice details omit answer-bearing content while reader details retain it", async () => {
  // Vite supplies the same bundled history metadata and environment as the app.
  const cacheDir = await mkdtemp(path.join(tmpdir(), "chinois-help-vite-"));
  const vite = await createServer({
    cacheDir,
    configFile: false,
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: "automatic" },
  });
  const previousWindow = globalThis.window;
  globalThis.window = { location: { pathname: "/en/" } };
  try {
    const { LearningDetails } = await vite.ssrLoadModule(
      "/src/client/features/learning-details/LearningDetails.tsx",
    );
    const { I18nProvider } = await vite.ssrLoadModule(
      "/src/client/i18n/I18n.tsx",
    );
    const props = {
      entry: entry("person", "人"),
      active: { anchors: [{ start: 0, end: 1 }] },
      content: page([]),
      speech: { available: false, stop() {} },
      reference: "SECRET_REFERENCE",
      detailsRef: { current: null },
      visible: true,
      onClose() {},
      onPractise() {},
      choose() {},
    };
    const render = (practiceHelp) =>
      renderToStaticMarkup(
        createElement(
          I18nProvider,
          null,
          createElement(LearningDetails, { ...props, practiceHelp }),
        ),
      );
    const help = render(true);
    assert.doesNotMatch(
      help,
      /SECRET_|history-meaning|history-origin|meaning\.svg/,
    );
    assert.match(help, /rén/);
    assert.match(help, /Stroke order/);
    assert.match(help, /Character history/);
    assert.match(help, /hanzi-history\/4eba\//);
    assert.doesNotMatch(
      help,
      /Practise writing|In the original|Explore the parts/,
    );
    const reader = render(false);
    for (const text of [
      "SECRET_MEANING",
      "SECRET_EXPLANATION",
      "SECRET_GRAMMAR",
      "SECRET_NOTE",
      "history-meaning",
      "history-origin",
    ])
      assert.ok(reader.includes(text), text);
  } finally {
    globalThis.window = previousWindow;
    await vite.close();
    await rm(cacheDir, { recursive: true, force: true });
  }
});
