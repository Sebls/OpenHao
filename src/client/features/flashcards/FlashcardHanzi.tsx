import { ChineseText } from "../../ui/ChineseText.tsx";
import { useEffect, useState } from "react";
import {
  loadCharacter,
  strokeDiagramTransform,
  type CharacterData,
} from "../writing/hanzi.ts";
import type { HanziFont } from "./useHanziFont.ts";

/** Static glyphs share the exact paths and transform used by stroke diagrams. */
export function FlashcardHanzi({
  form,
  font,
}: {
  form: string;
  font: HanziFont;
}) {
  const [loaded, setLoaded] = useState<{
    form: string;
    data: Record<string, CharacterData>;
  } | null>(null);
  const pending = font === "strokes" && loaded?.form !== form;
  const data = loaded?.form === form ? loaded.data : {};
  useEffect(() => {
    if (font !== "strokes") return;
    const controller = new AbortController();
    const characters = [...new Set(Array.from(form))];
    void Promise.all(
      characters.map(async (character) => {
        try {
          return [
            character,
            await loadCharacter(character, controller.signal),
          ] as const;
        } catch {
          // Keep the text glyph when local stroke data is unavailable.
          return null;
        }
      }),
    ).then((results) => {
      if (!controller.signal.aborted)
        setLoaded({
          form,
          data: Object.fromEntries(results.filter((result) => result !== null)),
        });
    });
    return () => controller.abort();
  }, [form, font]);

  return (
    <span
      className={`flashcard-glyphs flashcard-font-${font}`}
      aria-busy={pending}
    >
      {font === "strokes" ? (
        <>
          <span className="sr-only">{form}</span>
          <span aria-hidden="true">
            {Array.from(form, (character, index) =>
              pending || data[character] ? (
                <svg
                  key={index}
                  viewBox="0 0 260 260"
                  className="flashcard-stroke-glyph"
                >
                  <g transform={strokeDiagramTransform} fill="currentColor">
                    {data[character]?.strokes.map((path, stroke) => (
                      <path key={stroke} d={path} />
                    ))}
                  </g>
                </svg>
              ) : (
                <span key={index}>
                  <ChineseText text={character} />
                </span>
              ),
            )}
          </span>
        </>
      ) : (
        <ChineseText text={form} />
      )}
    </span>
  );
}
