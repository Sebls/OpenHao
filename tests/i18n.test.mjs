import test from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/client/i18n/en.ts";
import { fr } from "../src/client/i18n/fr.ts";
import { translator } from "../src/client/i18n/messages.ts";
import {
  localeFromPath,
  formatRoute,
  parseRoute,
} from "../src/client/app/router.ts";
import { localizedDocumentGroups } from "../src/client/features/library/variants.ts";

const placeholders = (value) =>
  [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("French catalog covers every English message and preserves interpolation placeholders", () => {
  assert.deepEqual(Object.keys(fr).sort(), Object.keys(en).sort());
  for (const key of Object.keys(en)) {
    assert.ok(fr[key].trim(), key);
    assert.deepEqual(placeholders(fr[key]), placeholders(en[key]), key);
  }
  assert.equal(translator("fr")("Your library"), "Votre bibliothèque");
  assert.equal(translator("en")("Your library"), "Your library");
  assert.equal(
    translator("fr")("{ready} of {total} pages prepared", {
      ready: 1,
      total: 3,
    }),
    "Pages préparées : 1 sur 3",
  );
  const value = "<em>$& {count}</em>";
  assert.equal(
    translator("fr")("Pages {value0}", { value0: value }),
    `Pages ${value}`,
  );
});

test("locale routes round-trip all views, source anchors and custom deployment bases", () => {
  const routes = [
    { view: "library" },
    {
      view: "reader",
      documentId: "lesson-fr",
      pageNumber: 12,
      annotationId: "字/1",
    },
    { view: "practice", documentId: "lesson-fr", pageNumber: 12 },
    {
      view: "writing",
      documentId: "lesson-fr",
      pageNumber: 12,
      annotationId: "字/1",
    },
  ];
  for (const base of ["/", "/chinois/"]) {
    for (const language of ["en", "fr"]) {
      for (const route of routes) {
        const url = formatRoute(route, base, language);
        assert.deepEqual(parseRoute(url, base), route);
        assert.equal(localeFromPath(url.split("?")[0], base), language);
      }
    }
  }
  assert.equal(localeFromPath("/"), "en");
  assert.equal(localeFromPath("/chinois/fr", "/chinois/"), "fr");
  assert.equal(localeFromPath("/french/"), "en");
  assert.equal(parseRoute("/de/"), null);
  assert.deepEqual(parseRoute("/fr"), { view: "library" });
  assert.equal(parseRoute("/fr/doc/lesson/page/0"), null);
});

test("localized libraries include only exact-language variants, with no English fallback", () => {
  const englishOnly = { documentId: "english-only", translationLanguage: "en" };
  const frenchOnly = { documentId: "french-only", translationLanguage: "fr" };
  const pairEn = {
    documentId: "paired",
    variantGroup: "pair",
    translationLanguage: "en",
  };
  const pairFr = {
    documentId: "paired-fr",
    variantGroup: "pair",
    translationLanguage: "fr",
  };
  const documents = [englishOnly, pairEn, pairFr, frenchOnly];
  assert.deepEqual(localizedDocumentGroups(documents, "en"), [
    [englishOnly],
    [pairEn],
  ]);
  assert.deepEqual(localizedDocumentGroups(documents, "fr"), [
    [pairFr],
    [frenchOnly],
  ]);
  assert.deepEqual(localizedDocumentGroups([englishOnly], "fr"), []);
  assert.deepEqual(documents, [englishOnly, pairEn, pairFr, frenchOnly]);
});

test("language switching finds legacy translations by exact PDF identity", async () => {
  const { translatedVariant } =
    await import("../src/client/features/library/variants.ts");
  const english = {
    documentId: "book",
    translationLanguage: "en",
    source: { sha256: "same-pdf" },
  };
  const french = {
    documentId: "book-fr",
    translationLanguage: "fr",
    source: { sha256: "same-pdf" },
  };
  const other = {
    ...french,
    documentId: "other",
    source: { sha256: "other-pdf" },
  };
  assert.equal(
    translatedVariant([english, french, other], english, "fr"),
    french,
  );
  assert.equal(translatedVariant([english, french], french, "en"), english);
  assert.equal(translatedVariant([english, other], english, "fr"), undefined);
  assert.equal(
    translatedVariant(
      [english, french, { ...french, documentId: "ambiguous" }],
      english,
      "fr",
    ),
    undefined,
  );
  const groupedEnglish = { ...english, variantGroup: "explicit" };
  const groupedFrench = { ...other, variantGroup: "explicit" };
  assert.equal(
    translatedVariant(
      [groupedEnglish, groupedFrench, french],
      groupedEnglish,
      "fr",
    ),
    groupedFrench,
  );
  assert.equal(
    translatedVariant([groupedEnglish, french], groupedEnglish, "fr"),
    undefined,
  );
});
