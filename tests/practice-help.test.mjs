import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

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
