import { ChineseText } from "../../ui/ChineseText.tsx";
import { useI18n } from "../../i18n/I18n.tsx";
import { useId, useState } from "react";
import type { Entry } from "../../../contracts/content.ts";
import { writingCharacters } from "./model.ts";
import { WritingBoard } from "./WritingBoard.tsx";
const strokeOrderPreference = "reader.stroke-order-expanded";
let strokeOrderExpanded = false;
function readStrokeOrderPreference() {
  try {
    const saved = localStorage.getItem(strokeOrderPreference);
    if (saved !== null) strokeOrderExpanded = saved !== "false";
  } catch {
    // Keep the preference for this session if browser storage is unavailable.
  }
  return strokeOrderExpanded;
}

export function StrokeOrder({
  entry,
  visible,
  onPractise,
}: {
  entry: Entry;
  visible: boolean;
  onPractise?: () => void;
}) {
  const { t } = useI18n();
  const viewerId = useId();
  const characters = writingCharacters(entry.form);
  const [expanded, setExpanded] = useState(readStrokeOrderPreference);
  const [selectedIndex, setSelectedIndex] = useState(0);
  if (!characters.length) return null;
  const practiceButton = onPractise && (
    <button className="full" onClick={onPractise}>
      {t(
        characters.length === 1
          ? "Practise writing a character"
          : entry.kind === "sentence"
            ? "Practise writing a sentence"
            : "Practise writing a word",
      )}
    </button>
  );

  return (
    <>
      <details
        open={expanded}
        onToggle={(event) => {
          const open = event.currentTarget.open;
          if (open === expanded) return;
          setExpanded(open);
          strokeOrderExpanded = open;
          try {
            localStorage.setItem(strokeOrderPreference, String(open));
          } catch {
            // The in-memory preference still applies to other characters.
          }
        }}
      >
        <summary>{t("Stroke order")}</summary>
        {expanded && (
          <>
            {characters.length > 1 && (
              <>
                <p className="stroke-character-hint">
                  {t("Choose a character to see its stroke order.")}
                </p>
                <div
                  className="stroke-character-strip"
                  role="group"
                  aria-label={t("Characters")}
                >
                  {characters.map((character, index) => (
                    <button
                      key={index}
                      type="button"
                      lang="zh-CN"
                      aria-label={t("Character {value0}: {value1}", {
                        value0: index + 1,
                        value1: character,
                      })}
                      aria-pressed={selectedIndex === index}
                      aria-controls={viewerId}
                      onClick={() => setSelectedIndex(index)}
                    >
                      <ChineseText text={character} />
                    </button>
                  ))}
                </div>
              </>
            )}
            <div id={viewerId} className="stroke-character-viewer">
              <WritingBoard
                key={selectedIndex}
                character={characters[selectedIndex]}
                mode="watch"
                visible={visible}
              />
            </div>
          </>
        )}
      </details>
      {practiceButton}
    </>
  );
}
