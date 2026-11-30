import type {
  Annotation,
  Entry,
  PageContent,
  Question,
} from "../../../contracts/content.ts";

/** Prefer the question's own entries and their parts before other library pages.
 * Only exact, reviewed character records are eligible; never infer a reading. */
export function practiceCharacters(
  question: Question,
  pages: Record<string, PageContent>,
) {
  const result = new Map<string, { entry: Entry; content: PageContent }>();
  const ownPage = question.pageId && pages[question.pageId];
  const pageList = ownPage
    ? [ownPage, ...Object.values(pages).filter((page) => page !== ownPage)]
    : Object.values(pages);
  for (const content of pageList) {
    const entries = content.entries.entries;
    const sourceIds = new Set([
      ...(question.entryIds ?? []),
      ...content.annotations.annotations
        .filter((a) => question.sourceAnnotationIds.includes(a.id))
        .map((a) => a.entryId),
    ]);
    const preferred = entries.filter((entry) => sourceIds.has(entry.id));
    const partIds = new Set(
      preferred.flatMap((entry) => entry.constituentIds ?? []),
    );
    for (const entry of [
      ...preferred,
      ...entries.filter((entry) => partIds.has(entry.id)),
      ...entries,
    ]) {
      if (
        entry.kind === "character" &&
        /^\p{Script=Han}$/u.test(entry.form) &&
        entry.reviewStatus === "reviewed" &&
        !result.has(entry.form)
      ) {
        result.set(entry.form, {
          entry: {
            ...entry,
            pronunciations: entry.pronunciations.filter(
              (p) => p.reviewStatus === "reviewed",
            ),
          },
          content,
        });
      }
    }
  }
  return result;
}

/** Resolve a real source occurrence, preferring the question's own context. */
export function practiceCharacterAnnotation(
  question: Question,
  content: PageContent,
  entry: Entry,
): Annotation | undefined {
  const sources = content.annotations.annotations.filter((a) =>
    question.sourceAnnotationIds.includes(a.id),
  );
  const occurrences = content.annotations.annotations.filter(
    (a) => a.entryId === entry.id && a.reviewStatus === "reviewed",
  );
  return (
    occurrences.find((a) =>
      a.anchors.every((anchor) =>
        sources.some((source) =>
          source.anchors.some(
            (outer) =>
              outer.pageId === anchor.pageId &&
              outer.extractionRevision === anchor.extractionRevision &&
              outer.start <= anchor.start &&
              outer.end >= anchor.end,
          ),
        ),
      ),
    ) ?? occurrences[0]
  );
}
