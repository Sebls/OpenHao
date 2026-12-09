import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDeck,
  scoreDeck,
  scoreSession,
  flashcardReducer,
  recordRecall,
  recallWeight,
  shuffledSessionQueue,
  loadProgress,
  saveProgress,
  STORAGE_KEY,
} from "../src/client/features/flashcards/model.ts";
import { formatRoute, parseRoute } from "../src/client/app/router.ts";

const entry = (id, form = "好", meaning = "good", extras = {}) => ({
  id,
  form,
  meaning,
  kind: "character",
  reviewStatus: "reviewed",
  pronunciations: [
    { system: "pinyin", value: "hǎo", reviewStatus: "reviewed" },
  ],
  ...extras,
});
const page = (entries) => ({
  entries: { entries },
  flashcards: {
    flashcards: entries
      .filter((e) => ["one", "word", "repeat", "different"].includes(e.id))
      .map((e) => ({
        id: `fc-${e.id}`,
        entryId: e.id,
        sourceAnnotationIds: [`a-${e.id}`],
        reviewStatus: "reviewed",
      })),
  },
  annotations: {
    annotations: entries.map((e) => ({
      id: `a-${e.id}`,
      entryId: e.id,
      reviewStatus: "reviewed",
    })),
  },
});
const document = () => ({
  manifest: {
    documentId: "lesson",
    translationLanguage: "en",
    pages: [
      { id: "p1", pageNumber: 1, state: "ready" },
      { id: "p2", pageNumber: 2, state: "ready" },
      { id: "p3", pageNumber: 3, state: "needs-review" },
    ],
  },
  pages: {
    p1: page([
      entry("one"),
      entry("word", "你好", "hello", { kind: "word" }),
      entry("sentence", "你好吗", "how are you", { kind: "sentence" }),
      entry("draft", "人", "person", { reviewStatus: "draft" }),
      entry("latin", "A", "letter"),
      entry("blank", "你", " "),
    ]),
    p2: page([
      entry("repeat"),
      entry("different", "好", "to like", {
        pronunciations: [
          { system: "pinyin", value: "hào", reviewStatus: "reviewed" },
        ],
      }),
    ]),
    p3: page([entry("unreviewed", "人", "person")]),
  },
});

test("deck uses reviewed source cards, deduplicates occurrences, retains context and page identity", () => {
  const doc = document();
  const all = buildDeck(doc);
  assert.equal(all.length, 3);
  assert.equal(buildDeck(doc, 1).length, 2);
  assert.equal(buildDeck(doc, 2).length, 2);
  assert.equal(buildDeck(doc, 3).length, 0);
  assert.equal(buildDeck(doc, 999).length, 0);
  assert.equal(all[0].id, buildDeck(doc, 2)[0].id);
  assert.equal(buildDeck(doc, 2)[0].annotationId, "a-repeat");
  assert.notEqual(all[0].id, all[2].id);
  const corrected = structuredClone(doc);
  corrected.manifest.contentRevision = 2;
  assert.equal(buildDeck(corrected)[0].id, all[0].id);
  corrected.pages.p1.entries.entries[0].meaning = "well";
  assert.notEqual(buildDeck(corrected)[0].id, all[0].id);
  corrected.manifest.translationLanguage = "fr";
  assert.notEqual(buildDeck(corrected)[1].id, all[1].id);
  doc.pages.p1.annotations.annotations[0].reviewStatus = "needs-review";
  assert.equal(buildDeck(doc, 1).length, 1);
});

test("recall ratings guide future practice without dates or waiting", () => {
  const good = recordRecall(undefined, "good");
  const difficult = recordRecall(good, "hard");
  const forgotten = recordRecall(difficult, "again");
  assert.equal(forgotten.reviews, 3);
  assert.equal(forgotten.lapses, 1);
  assert.ok(recallWeight(forgotten) > recallWeight(difficult));
  assert.ok(recallWeight(difficult) > recallWeight(undefined));
  assert.ok(recallWeight(undefined) > recallWeight(good));
  assert.ok(recallWeight(good) > recallWeight(recordRecall(good, "easy")));
  assert.deepEqual(Object.keys(good).sort(), ["lapses", "rating", "reviews"]);
});

test("all cards remain available even immediately after knowing them well", () => {
  const deck = buildDeck(document());
  const progress = Object.fromEntries(
    deck.map((c) => [c.id, recordRecall(undefined, "easy")]),
  );
  const queue = shuffledSessionQueue(deck, progress, 20, () => 0.5);
  assert.equal(queue.length, deck.length);
  assert.equal(new Set(queue.map((c) => c.id)).size, deck.length);
  assert.equal(progress[buildDeck(document(), 2)[0].id].rating, "easy");
});

test("progress survives reload and safely handles unavailable or malformed storage", () => {
  let value;
  const storage = {
    getItem: (key) => {
      assert.equal(key, STORAGE_KEY);
      return value;
    },
    setItem: (_key, v) => {
      value = v;
    },
  };
  const progress = { card: recordRecall(undefined, "good") };
  assert.equal(saveProgress(progress, storage), true);
  assert.deepEqual(loadProgress(storage), progress);
  value = '{"version":1,"cards":{"bad":{"due":-1},"no":null}}';
  assert.deepEqual(loadProgress(storage), {});
  value = '{"version":99,"cards":{}}';
  assert.deepEqual(loadProgress(storage), {});
  value = "broken";
  assert.deepEqual(loadProgress(storage), {});
  assert.equal(saveProgress(progress, null), false);
  assert.deepEqual(loadProgress(null), {});
  assert.equal(
    saveProgress(progress, {
      setItem() {
        throw Error("quota");
      },
    }),
    false,
  );
});

test("flashcard routes round-trip scope, locale and Pages base path", () => {
  for (const base of ["/", "/OpenHao/"])
    for (const locale of ["en", "fr"])
      for (const pageNumber of [undefined, 2]) {
        const route = {
          view: "flashcards",
          documentId: "lesson",
          ...(pageNumber ? { pageNumber } : {}),
        };
        assert.deepEqual(
          parseRoute(formatRoute(route, base, locale), base),
          route,
        );
      }
});

test("session requires revealing, retries forgotten cards, completes and starts cleanly", () => {
  const cards = buildDeck(document(), 1);
  let session = flashcardReducer(null, { type: "start", cards });
  assert.equal(
    flashcardReducer(session, { type: "rate", rating: "good" }),
    session,
  );
  session = flashcardReducer(session, { type: "reveal" });
  session = flashcardReducer(session, { type: "rate", rating: "again" });
  assert.equal(session.index, 1);
  assert.equal(session.queue.length, 3);
  assert.equal(session.queue[2].id, cards[0].id);
  assert.equal(cards.length, 2);
  assert.equal(session.revealed, false);
  for (let i = 0; i < 2; i++) {
    session = flashcardReducer(session, { type: "reveal" });
    session = flashcardReducer(session, { type: "rate", rating: "good" });
  }
  assert.equal(session.index, session.queue.length);
  assert.equal(session.again, 1);
  assert.equal(flashcardReducer(session, { type: "reveal" }), session);
  assert.equal(flashcardReducer(session, { type: "clear" }), null);
  assert.equal(flashcardReducer(session, { type: "start", cards }).index, 0);
});

test("card flip is reversible without rating or advancing the queue", () => {
  const initial = flashcardReducer(null, {
    type: "start",
    cards: buildDeck(document(), 1),
  });
  const back = flashcardReducer(initial, { type: "flip" });
  assert.equal(back.revealed, true);
  const front = flashcardReducer(back, { type: "flip" });
  assert.equal(front.revealed, false);
  assert.equal(front.index, 0);
  assert.equal(front.queue, initial.queue);
  assert.equal(
    flashcardReducer(front, { type: "rate", rating: "good" }),
    front,
  );
  const next = flashcardReducer(flashcardReducer(front, { type: "flip" }), {
    type: "rate",
    rating: "good",
  });
  assert.equal(next.index, 1);
  assert.equal(next.revealed, false);
});

test("new sessions shuffle eligible cards and choose new material randomly without mutating decks", () => {
  const deck = Array.from({ length: 12 }, (_, i) => ({
    ...buildDeck(document())[0],
    id: `card-${i}`,
  }));
  const originalIds = deck.map((c) => c.id);
  const a = shuffledSessionQueue(deck, {}, 10, () => 0);
  const b = shuffledSessionQueue(deck, {}, 10, () => 0.999);
  assert.equal(a.length, 10);
  assert.equal(new Set(a.map((c) => c.id)).size, 10);
  assert.notDeepEqual(
    a.map((c) => c.id),
    b.map((c) => c.id),
  );
  assert.notDeepEqual(new Set(a.map((c) => c.id)), new Set(b.map((c) => c.id)));
  assert.deepEqual(
    deck.map((c) => c.id),
    originalIds,
  );
  assert.equal(shuffledSessionQueue([], {}, 10).length, 0);
});

test("selection brings difficult cards back more often without excluding familiar cards", () => {
  const deck = buildDeck(document());
  const progress = {
    [deck[0].id]: recordRecall(undefined, "again"),
    [deck[1].id]: recordRecall(undefined, "good"),
    [deck[2].id]: recordRecall(undefined, "easy"),
  };
  let seed = 42;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const counts = [0, 0, 0];
  for (let i = 0; i < 2000; i++)
    counts[deck.indexOf(shuffledSessionQueue(deck, progress, 1, random)[0])]++;
  assert.ok(counts[0] > counts[1] * 2);
  assert.ok(counts[1] > counts[2]);
  assert.ok(counts[2] > 0);
});

test("saved interval-based history migrates without losing reviews or blocking practice", () => {
  const legacy = { due: 9e12, interval: 4, ease: 2.65, reviews: 5, lapses: 1 };
  const storage = {
    getItem: () => JSON.stringify({ version: 1, cards: { card: legacy } }),
  };
  assert.deepEqual(loadProgress(storage), {
    card: { rating: "easy", reviews: 5, lapses: 1 },
  });
});

test("prepared flashcard definitions own deck membership, including an explicit empty deck", () => {
  const doc = document();
  doc.pages.p1.flashcards.flashcards = [doc.pages.p1.flashcards.flashcards[1]];
  assert.deepEqual(
    buildDeck(doc, 1).map((c) => c.entry.form),
    ["你好"],
  );
  assert.equal(buildDeck(doc, 1)[0].definitionId, "fc-word");
  doc.pages.p1.flashcards.flashcards = [];
  assert.equal(buildDeck(doc, 1).length, 0);
  delete doc.pages.p1.flashcards;
  assert.equal(buildDeck(doc, 1).length, 0);
});

test("ending a flashcard session keeps completed reviews and does not rate the open card", () => {
  const cards = buildDeck(document(), 1);
  let session = flashcardReducer(null, { type: "start", cards });
  session = flashcardReducer(session, { type: "reveal" });
  session = flashcardReducer(session, { type: "rate", rating: "again" });
  session = flashcardReducer(session, { type: "reveal" });
  const ended = flashcardReducer(session, { type: "finish" });
  assert.equal(ended.finished, true);
  assert.equal(ended.index, 1);
  assert.equal(ended.again, 1);
  assert.equal(ended.queue, session.queue);
  assert.equal(ended.revealed, false);
  for (const action of [{ type: "flip" }, { type: "rate", rating: "good" }])
    assert.equal(flashcardReducer(ended, action), ended);
  assert.equal(flashcardReducer(ended, { type: "clear" }), null);
  assert.equal(
    flashcardReducer(ended, { type: "start", cards }).finished,
    false,
  );
});

test("ending before the first flashcard review produces an empty summary", () => {
  const initial = flashcardReducer(null, {
    type: "start",
    cards: buildDeck(document(), 1),
  });
  const ended = flashcardReducer(initial, { type: "finish" });
  assert.equal(ended.index, 0);
  assert.equal(ended.finished, true);
});

test("deck overview orders latest saved recall strongest first, keeping new cards distinct from Again", () => {
  const base = buildDeck(document())[0];
  const cards = ["new", "again", "good", "hard", "easy", "another-good"].map(
    (id) => ({ ...base, id }),
  );
  const progress = Object.fromEntries(
    cards
      .filter((card) => card.id !== "new")
      .map((card) => [
        card.id,
        {
          rating: card.id === "another-good" ? "good" : card.id,
          reviews: 7,
          lapses: 1,
        },
      ]),
  );
  const before = structuredClone({ cards, progress });
  const scored = scoreDeck(cards, progress);
  assert.deepEqual(
    scored.map((item) => [item.card.id, item.score]),
    [
      ["easy", 100],
      ["good", 67],
      ["another-good", 67],
      ["hard", 33],
      ["again", 0],
      ["new", null],
    ],
  );
  assert.deepEqual({ cards, progress }, before);
});

test("session scores average retries, exclude ungraded cards and reset independently of saved history", () => {
  const [first, second] = buildDeck(document(), 1);
  let session = flashcardReducer(null, {
    type: "start",
    cards: [first, second],
  });
  assert.deepEqual(scoreSession(session), []);
  const grade = (rating) => {
    session = flashcardReducer(session, { type: "reveal" });
    session = flashcardReducer(session, { type: "rate", rating });
  };
  grade("again");
  const firstReview = session;
  assert.equal(firstReview.reviews.length, 1);
  assert.deepEqual(
    scoreSession(flashcardReducer(session, { type: "finish" })).map((item) => [
      item.card.id,
      item.score,
      item.reviews,
    ]),
    [[first.id, 0, 1]],
  );
  grade("easy");
  grade("good");
  assert.equal(session.finished, true);
  assert.deepEqual(
    scoreSession(session).map((item) => [
      item.card.id,
      item.score,
      item.reviews,
    ]),
    [
      [second.id, 100, 1],
      [first.id, 33, 2],
    ],
  );
  assert.equal(firstReview.reviews.length, 1);
  assert.equal(session.reviews.length, 3);
  const restart = flashcardReducer(session, { type: "start", cards: [first] });
  assert.deepEqual(scoreSession(restart), []);
  assert.deepEqual(
    scoreSession(flashcardReducer(restart, { type: "finish" })),
    [],
  );
});
