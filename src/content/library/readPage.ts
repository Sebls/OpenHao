import fs from "node:fs";
import path from "node:path";
import type {
  Manifest,
  Page,
  PageContent,
  FlashcardsFile,
} from "../../contracts/content.ts";
import { read } from "./files.ts";
import { prepareFlashcards } from "./flashcards.ts";

/** The same checked content shape is used for local HTTP and static export. */
export function readPage(
  dir: string,
  manifest: Manifest,
  page: Page,
): PageContent {
  const base = path.join(dir, "pages", page.id);
  const entries = read<PageContent["entries"]>(path.join(base, "entries.json"));
  const annotations = read<PageContent["annotations"]>(
    path.join(base, "annotations.json"),
  );
  const file = `pages/${page.id}/flashcards.json`;
  return {
    text: fs.readFileSync(path.join(base, "text.txt"), "utf8"),
    layout: read<PageContent["layout"]>(path.join(base, "layout.json")),
    entries,
    annotations,
    questions: read<PageContent["questions"]>(
      path.join(base, "questions.json"),
    ),
    review: read<PageContent["review"]>(path.join(base, "review.json")),
    // Legacy compatibility belongs to content delivery, never to the browser.
    flashcards:
      file in manifest.files
        ? read<FlashcardsFile>(path.join(dir, file))
        : prepareFlashcards(entries, annotations),
  };
}
