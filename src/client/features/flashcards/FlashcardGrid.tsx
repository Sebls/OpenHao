import { useId, useRef, useState } from "react";
import type { StudyDocument } from "../../../contracts/content.ts";
import { useI18n } from "../../i18n/I18n.tsx";
import type { Speech } from "../speech/useSpeech.ts";
import { FlashcardDetails } from "./FlashcardDetails.tsx";
import { FlashcardHanzi } from "./FlashcardHanzi.tsx";
import type { ScoredCard } from "./model.ts";
import type { HanziFont } from "./useHanziFont.ts";

export function FlashcardGrid({
  items,
  doc,
  speech,
  font,
  sessionOnly = false,
}: {
  items: ScoredCard[];
  doc: StudyDocument;
  speech: Speech;
  font: HanziFont;
  sessionOnly?: boolean;
}) {
  const { t } = useI18n();
  const headingId = useId();
  const [selected, setSelected] = useState<ScoredCard | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  return (
    <section className="flashcard-overview" aria-labelledby={headingId}>
      <div className="flashcard-overview-heading">
        <h3 id={headingId}>
          {t(sessionOnly ? "Cards practised this session" : "Your cards")}
        </h3>
        <span>{t("Strongest first")}</span>
      </div>
      <p className="flashcard-score-help">
        {t(
          sessionOnly
            ? "Session scores average your ratings, including retries. Earlier sessions do not affect these scores."
            : "Saved recall reflects your latest rating. New cards have not been rated yet.",
        )}
      </p>
      <p className="flashcard-score-help">
        {t("Again 0% · Hard 33% · Good 67% · Easy 100%")}
      </p>
      {items.length ? (
        <ul className="flashcard-grid">
          {items.map((item) => {
            const { card, score, rating } = item;
            const status =
              score === null ? t("New") : t("{score}% recall", { score });
            return (
              <li key={card.id}>
                <button
                  type="button"
                  className="flashcard-grid-card"
                  aria-haspopup="dialog"
                  aria-label={t("Learning details for {form}: {meaning}", {
                    form: card.entry.form,
                    meaning: card.entry.meaning,
                  })}
                  onClick={(event) => {
                    speech.stop();
                    trigger.current = event.currentTarget;
                    setSelected(item);
                  }}
                >
                  <span
                    className="flashcard-grid-hanzi"
                    data-length={Array.from(card.entry.form).length}
                    lang="zh-CN"
                  >
                    <FlashcardHanzi form={card.entry.form} font={font} />
                  </span>
                  <span
                    className="flashcard-grid-meaning"
                    lang={doc.manifest.translationLanguage}
                  >
                    {card.entry.meaning}
                  </span>
                </button>
                <div className="flashcard-grid-score">
                  <span>{status}</span>
                  <span>
                    {sessionOnly
                      ? t(
                          item.reviews === 1
                            ? "{count} review"
                            : "{count} reviews",
                          { count: item.reviews },
                        )
                      : rating
                        ? t(
                            (
                              {
                                again: "Again",
                                hard: "Hard",
                                good: "Good",
                                easy: "Easy",
                              } as const
                            )[rating],
                          )
                        : "—"}
                  </span>
                </div>
                <progress
                  max={100}
                  value={score ?? 0}
                  aria-label={t("{form}: {status}", {
                    form: card.entry.form,
                    status,
                  })}
                  aria-valuetext={status}
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="flashcard-score-help">
          {t("No cards were rated in this session.")}
        </p>
      )}
      {selected && (
        <FlashcardDetails
          key={selected.card.id}
          card={selected.card}
          doc={doc}
          speech={speech}
          onClose={() => {
            setSelected(null);
            requestAnimationFrame(() =>
              trigger.current?.focus({ preventScroll: true }),
            );
          }}
        />
      )}
    </section>
  );
}
