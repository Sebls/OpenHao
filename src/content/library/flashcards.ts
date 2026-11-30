import type {
  AnnotationsFile,
  EntriesFile,
  FlashcardsFile,
} from "../../contracts/content.ts";

/** Preparation policy, not reader policy. Reuses accepted teaching without
 * inventing meanings, pronunciations or additional source material. */
export function prepareFlashcards(
  entries: EntriesFile,
  annotations: AnnotationsFile,
): FlashcardsFile {
  return {
    documentId: entries.documentId,
    pageId: entries.pageId,
    extractionRevision: entries.extractionRevision,
    flashcards: entries.entries.flatMap((entry) => {
      if (
        entry.reviewStatus !== "reviewed" ||
        !["character", "word"].includes(entry.kind) ||
        !entry.meaning.trim() ||
        !/^\p{Script=Han}{1,4}$/u.test(entry.form)
      )
        return [];
      const sources = annotations.annotations.filter(
        (a) => a.entryId === entry.id && a.reviewStatus === "reviewed",
      );
      return sources.length
        ? [
            {
              id: `fc-${entries.pageId}-${entry.id}`,
              entryId: entry.id,
              sourceAnnotationIds: sources.map((a) => a.id),
              reviewStatus: "reviewed" as const,
            },
          ]
        : [];
    }),
  };
}
