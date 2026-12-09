import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

test("shared Hanzi grid labels saved and session scores separately and leaves loading glyphs blank", async () => {
  const cacheDir = await mkdtemp(path.join(tmpdir(), "chinois-grid-vite-"));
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
    const { FlashcardGrid } = await vite.ssrLoadModule(
      "/src/client/features/flashcards/FlashcardGrid.tsx",
    );
    const { I18nProvider } = await vite.ssrLoadModule(
      "/src/client/i18n/I18n.tsx",
    );
    const card = {
      id: "card",
      entry: { form: "不客气", meaning: "you are welcome" },
    };
    const props = {
      items: [{ card, score: 67, rating: "good", reviews: 2 }],
      doc: { manifest: { translationLanguage: "en" } },
      speech: {},
      font: "strokes",
    };
    const render = (extra) =>
      renderToStaticMarkup(
        createElement(
          I18nProvider,
          null,
          createElement(FlashcardGrid, { ...props, ...extra }),
        ),
      );
    const saved = render({});
    assert.match(saved, /Your cards/);
    assert.match(saved, /latest rating/);
    assert.match(saved, /value="67"/);
    assert.match(saved, /aria-haspopup="dialog"/);
    assert.match(saved, /aria-busy="true"/);
    assert.equal((saved.match(/<svg/g) || []).length, 3);
    assert.ok(!saved.includes("<path"));
    assert.ok(!saved.includes("<span>不"));
    const session = render({ sessionOnly: true });
    assert.match(session, /Cards practised this session/);
    assert.match(session, /including retries/);
    assert.match(session, /2 reviews/);
    assert.ok(!session.includes("latest rating"));
    assert.match(
      render({ items: [{ card, score: null, reviews: 0 }] }),
      /aria-valuetext="New"/,
    );
    assert.match(
      render({ sessionOnly: true, items: [] }),
      /No cards were rated in this session/,
    );
  } finally {
    globalThis.window = previousWindow;
    await vite.close();
    await rm(cacheDir, { recursive: true, force: true });
  }
});
