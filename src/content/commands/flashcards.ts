import fs from "node:fs";
import path from "node:path";
import type {
  AnnotationsFile,
  EntriesFile,
  Manifest,
} from "../../contracts/content.ts";
import { prepareFlashcards } from "../library/flashcards.ts";
import { current, read, write } from "../library/index.ts";
import type { Options } from "../options.ts";
import {
  idCheck,
  log,
  parsePages,
  refresh,
  stageExisting,
  staging,
} from "./context.ts";

export function flashcards(opts: Options) {
  const id = idCheck(opts.id);
  const existingStage = fs.existsSync(staging(id));
  const source = existingStage ? staging(id) : current(id);
  if (!source) throw Error("No document to prepare: " + id);
  const manifest = read<Manifest>(path.join(source, "manifest.json"));
  const requested = parsePages(
    opts.pages,
    manifest.source.pageCount,
    opts["all-pages"],
  );
  const selected = manifest.pages.filter(
    (p) =>
      requested.includes(p.pageNumber) &&
      p.state === "ready" &&
      !fs.existsSync(path.join(source, "pages", p.id, "flashcards.json")),
  );
  if (!selected.length) {
    log({ id, added: [], unchangedRevision: manifest.contentRevision });
    return;
  }
  const dir = existingStage ? source : stageExisting(id);
  for (const page of selected) {
    const base = path.join(dir, "pages", page.id);
    write(
      path.join(base, "flashcards.json"),
      prepareFlashcards(
        read<EntriesFile>(path.join(base, "entries.json")),
        read<AnnotationsFile>(path.join(base, "annotations.json")),
      ),
    );
  }
  refresh(dir);
  log({
    id,
    added: selected.map((p) => p.pageNumber),
    staging: dir,
    next: "Review flashcard references; validate and publish. Existing teaching and extraction files are unchanged.",
  });
}
