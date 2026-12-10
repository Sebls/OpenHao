import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { parseChineseTypography } from "../src/client/ui/chineseTypography.ts";
import { createServer } from "vite";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

test("Chinese typography migrates saved font choices and validates size and weight", () => {
  const defaults = { font: "default", size: 100, weight: "default" };
  for (const raw of [
    null,
    "broken",
    "null",
    "[]",
    '{"font":"unknown","size":0,"weight":"bold"}',
  ])
    assert.deepEqual(parseChineseTypography(raw), defaults);
  assert.deepEqual(parseChineseTypography("kai"), { ...defaults, font: "kai" });
  const value = { font: "song", size: 125, weight: "700" };
  assert.deepEqual(parseChineseTypography(JSON.stringify(value)), value);
  assert.deepEqual(
    parseChineseTypography('{"font":"hei","size":150,"weight":"400"}'),
    { font: "hei", size: 150, weight: "400" },
  );
});

test("Chinese text applies typography to Hanzi while preserving Latin, pinyin and IPA", async () => {
  const cacheDir = await mkdtemp(
    path.join(tmpdir(), "chinois-typography-vite-"),
  );
  const vite = await createServer({
    cacheDir,
    configFile: false,
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: "automatic" },
  });
  try {
    const { ChineseText } = await vite.ssrLoadModule(
      "/src/client/ui/ChineseText.tsx",
    );
    const output = renderToStaticMarkup(
      React.createElement(ChineseText, {
        text: "AI小语 · nǐ hǎo [ni²¹⁴] 你好𠮷",
      }),
    );
    assert.equal(
      output,
      'AI<span class="chinese-text">小语</span> · nǐ hǎo [ni²¹⁴] <span class="chinese-text">你好𠮷</span>',
    );
    assert.equal(
      renderToStaticMarkup(
        React.createElement(ChineseText, { text: undefined }),
      ),
      "",
    );
  } finally {
    await vite.close();
    await rm(cacheDir, { recursive: true, force: true });
  }
});
