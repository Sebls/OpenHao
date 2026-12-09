import type { Entry, StudyDocument } from "../../../contracts/content.ts";

export interface Flashcard {
  id: string;
  entry: Entry;
  pageNumber: number;
  annotationId: string;
  definitionId?: string;
}
export type Rating = "again" | "hard" | "good" | "easy";
export interface CardProgress {
  rating: Rating;
  reviews: number;
  lapses: number;
}
export type Progress = Record<string, CardProgress>;
export const STORAGE_KEY = "openhao.flashcards.v1";

/** Semantic identity survives revisions and deduplicates repeated occurrences,
 * while preserving different meanings, readings and explanation languages. */
export function buildDeck(
  doc: StudyDocument,
  pageNumber?: number,
): Flashcard[] {
  const cards = new Map<string, Flashcard>();
  for (const page of doc.manifest.pages) {
    if (
      page.state !== "ready" ||
      (pageNumber !== undefined && page.pageNumber !== pageNumber)
    )
      continue;
    const content = doc.pages[page.id];
    if (!content) continue;
    for (const definition of content.flashcards?.flashcards ?? []) {
      const entry = content.entries.entries.find(
        (e) => e.id === definition.entryId,
      );
      const annotation = content.annotations.annotations.find(
        (a) =>
          definition.sourceAnnotationIds.includes(a.id) &&
          a.entryId === definition.entryId &&
          a.reviewStatus === "reviewed",
      );
      if (
        !entry ||
        !annotation ||
        definition.reviewStatus !== "reviewed" ||
        entry.reviewStatus !== "reviewed"
      )
        continue;
      const readings = entry.pronunciations
        .filter((p) => p.reviewStatus === "reviewed")
        .map((p) => [p.system, p.value]);
      const id = JSON.stringify([
        doc.manifest.documentId,
        doc.manifest.translationLanguage,
        entry.kind,
        entry.form,
        entry.meaning,
        readings,
      ]);
      if (!cards.has(id))
        cards.set(id, {
          id,
          entry,
          definitionId: definition.id,
          pageNumber: page.pageNumber,
          annotationId: annotation.id,
        });
    }
  }
  return [...cards.values()];
}

/** Recall guides future selection; no clock or waiting period is involved. */
export function recordRecall(
  previous: CardProgress | undefined,
  rating: Rating,
): CardProgress {
  return {
    rating,
    reviews: (previous?.reviews ?? 0) + 1,
    lapses: (previous?.lapses ?? 0) + (rating === "again" ? 1 : 0),
  };
}

export function recallWeight(progress: CardProgress | undefined): number {
  return progress
    ? { again: 8, hard: 5, good: 2, easy: 1 }[progress.rating]
    : 4;
}

/** Weighted sampling without replacement keeps difficult and unseen cards in
 * practice more often, while every card remains available in every session. */
export function shuffledSessionQueue(
  deck: Flashcard[],
  progress: Progress,
  limit: number,
  random: () => number = Math.random,
): Flashcard[] {
  const pool = [...deck];
  const selected: Flashcard[] = [];
  while (pool.length && selected.length < limit) {
    const total = pool.reduce(
      (sum, card) => sum + recallWeight(progress[card.id]),
      0,
    );
    let target = random() * total;
    let index = 0;
    for (; index < pool.length - 1; index++) {
      target -= recallWeight(progress[pool[index].id]);
      if (target < 0) break;
    }
    selected.push(pool.splice(index, 1)[0]);
  }
  // Selection weights affect membership, not the presentation order.
  for (let i = selected.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [selected[i], selected[j]] = [selected[j], selected[i]];
  }
  return selected;
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
function browserStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
export function loadProgress(storage = browserStorage()): Progress {
  try {
    const raw = JSON.parse(storage?.getItem(STORAGE_KEY) || "null");
    if (
      ![1, 2].includes(raw?.version) ||
      !raw.cards ||
      typeof raw.cards !== "object" ||
      Array.isArray(raw.cards)
    )
      return {};
    const cards: Progress = {};
    for (const [id, value] of Object.entries(raw.cards)) {
      if (!value || typeof value !== "object") continue;
      const p = value as Partial<CardProgress> & {
        due?: number;
        interval?: number;
        ease?: number;
      };
      if (
        !Number.isSafeInteger(p.reviews) ||
        p.reviews! < 0 ||
        !Number.isSafeInteger(p.lapses) ||
        p.lapses! < 0
      )
        continue;
      if (
        raw.version === 2 &&
        ["again", "hard", "good", "easy"].includes(p.rating ?? "")
      ) {
        cards[id] = {
          rating: p.rating!,
          reviews: p.reviews!,
          lapses: p.lapses!,
        };
      } else if (
        raw.version === 1 &&
        [p.due, p.interval, p.ease].every(
          (n) => typeof n === "number" && Number.isFinite(n),
        ) &&
        p.due! >= 0 &&
        p.interval! >= 0 &&
        p.ease! >= 1.3 &&
        p.ease! <= 3
      ) {
        // Preserve previous reviews, translating the old schedule into a recall
        // preference. Old dates are intentionally not used to exclude cards.
        const rating: Rating =
          p.interval! < 1
            ? "again"
            : p.ease! < 2.5
              ? "hard"
              : p.ease! > 2.5
                ? "easy"
                : "good";
        cards[id] = { rating, reviews: p.reviews!, lapses: p.lapses! };
      }
    }
    return cards;
  } catch {
    return {};
  }
}
export function saveProgress(
  progress: Progress,
  storage = browserStorage(),
): boolean {
  try {
    if (!storage) return false;
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 2, cards: progress }),
    );
    return true;
  } catch {
    return false;
  }
}

export interface FlashcardSession {
  queue: Flashcard[];
  reviews: { card: Flashcard; rating: Rating }[];
  index: number;
  again: number;
  revealed: boolean;
  finished: boolean;
}
export type FlashcardAction =
  | { type: "start"; cards: Flashcard[] }
  | { type: "reveal" }
  | { type: "flip" }
  | { type: "rate"; rating: Rating }
  | { type: "clear" }
  | { type: "finish" };

export function flashcardReducer(
  session: FlashcardSession | null,
  action: FlashcardAction,
): FlashcardSession | null {
  if (action.type === "clear") return null;
  if (action.type === "start")
    return {
      queue: [...action.cards],
      reviews: [],
      index: 0,
      again: 0,
      revealed: false,
      finished: false,
    };
  if (!session || session.finished) return session;
  if (action.type === "finish")
    return { ...session, finished: true, revealed: false };
  if (!session.queue[session.index]) return session;
  if (action.type === "flip")
    return { ...session, revealed: !session.revealed };
  if (action.type === "reveal") return { ...session, revealed: true };
  if (!session.revealed) return session;
  return {
    reviews: [
      ...session.reviews,
      { card: session.queue[session.index], rating: action.rating },
    ],
    queue:
      action.rating === "again"
        ? [...session.queue, session.queue[session.index]]
        : session.queue,
    index: session.index + 1,
    again: session.again + (action.rating === "again" ? 1 : 0),
    revealed: false,
    finished:
      session.index + 1 >= session.queue.length && action.rating !== "again",
  };
}

export const ratingPoints: Record<Rating, number> = {
  again: 0,
  hard: 1,
  good: 2,
  easy: 3,
};

export interface ScoredCard {
  card: Flashcard;
  score: number | null;
  rating?: Rating;
  reviews: number;
}

/** Stable ties preserve source order and distinct semantic cards. */
function strongestFirst(cards: ScoredCard[]): ScoredCard[] {
  return cards.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}

export function scoreDeck(deck: Flashcard[], progress: Progress): ScoredCard[] {
  return strongestFirst(
    deck.map((card) => {
      const saved = progress[card.id];
      return {
        card,
        score: saved
          ? Math.round((ratingPoints[saved.rating] / 3) * 100)
          : null,
        rating: saved?.rating,
        reviews: saved?.reviews ?? 0,
      };
    }),
  );
}

/** Session scores average every graded attempt, independently of saved history. */
export function scoreSession(session: FlashcardSession): ScoredCard[] {
  const cards = new Map<
    string,
    { card: Flashcard; points: number; reviews: number }
  >();
  for (const { card, rating } of session.reviews) {
    const previous = cards.get(card.id);
    cards.set(card.id, {
      card,
      points: (previous?.points ?? 0) + ratingPoints[rating],
      reviews: (previous?.reviews ?? 0) + 1,
    });
  }
  return strongestFirst(
    [...cards.values()].map(({ card, points, reviews }) => ({
      card,
      score: Math.round((points / (reviews * 3)) * 100),
      reviews,
    })),
  );
}
