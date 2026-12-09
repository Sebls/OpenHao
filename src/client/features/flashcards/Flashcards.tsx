import { useEffect, useMemo, useRef, useState } from "react";
import type { Manifest, StudyDocument } from "../../../contracts/content.ts";
import { useI18n } from "../../i18n/I18n.tsx";
import { StudyScope } from "../../ui/StudyScope.tsx";
import { FlashcardGrid } from "./FlashcardGrid.tsx";
import { FlashcardHanzi } from "./FlashcardHanzi.tsx";
import type { HanziFont } from "./useHanziFont.ts";
import { FlashcardDetails } from "./FlashcardDetails.tsx";
import { documentTitle } from "../library/documentTitle.ts";
import { PronunciationButton } from "../speech/PronunciationButton.tsx";
import type { Speech } from "../speech/useSpeech.ts";
import {
  buildDeck,
  scoreDeck,
  scoreSession,
  type FlashcardAction,
  type FlashcardSession,
  loadProgress,
  shuffledSessionQueue,
  saveProgress,
  recordRecall,
  type Rating,
} from "./model.ts";

export function Flashcards({
  doc,
  documents,
  onDocument,
  limit,
  onLimit,
  session,
  dispatch,
  pageNumber,
  visible,
  speech,
  onScope,
  scopeLabel,
  hanziFont,
}: {
  doc: StudyDocument;
  documents: Manifest[];
  limit: number;
  onLimit: (limit: number) => void;
  onDocument: (documentId: string) => void;
  session: FlashcardSession | null;
  dispatch: (action: FlashcardAction) => void;
  pageNumber?: number;
  visible: boolean;
  speech: Speech;
  onScope: (page?: number) => void;
  scopeLabel: string;
  hanziFont: HanziFont;
}) {
  const { t, language } = useI18n();
  const [progress, setProgress] = useState(loadProgress);
  const revealed = session?.revealed ?? false;
  const [saveFailed, setSaveFailed] = useState(false);
  const revealButton = useRef<HTMLButtonElement>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const infoButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const deck = useMemo(() => buildDeck(doc, pageNumber), [doc, pageNumber]);
  const sessionCount = Math.min(deck.length, limit);
  const newCount = deck.filter((c) => !progress[c.id]).length;
  const practiceCount = deck.filter((c) =>
    ["again", "hard"].includes(progress[c.id]?.rating),
  ).length;
  const card = session?.queue[session.index];
  const complete = session && (session.finished || !card);

  useEffect(() => {
    if (!visible) return;
    if (card && !complete) revealButton.current?.focus();
    else heading.current?.focus({ preventScroll: true });
  }, [visible, card?.id, session?.index, complete]);

  // Include the queue position so a one-card retry still plays again.
  const autoplayed = useRef<{ card: typeof card; index: number } | null>(null);
  const speechRef = useRef(speech);
  speechRef.current = speech;
  useEffect(() => {
    if (!card || complete) {
      autoplayed.current = null;
      return;
    }
    if (!visible) return;
    if (!speech.flashcardAutoplay) {
      autoplayed.current = { card, index: session!.index };
      return;
    }
    if (
      !speech.available ||
      (autoplayed.current?.card === card &&
        autoplayed.current?.index === session?.index)
    )
      return;
    autoplayed.current = { card, index: session!.index };
    speechRef.current.speak(card.entry.speechTarget || card.entry.form);
  }, [
    visible,
    card,
    session?.index,
    complete,
    speech.available,
    speech.flashcardAutoplay,
  ]);

  function rate(rating: Rating) {
    if (!card || !session || !revealed) return;
    speech.stop();
    const next = {
      ...loadProgress(),
      ...progress,
      [card.id]: recordRecall(progress[card.id], rating),
    };
    setProgress(next);
    setSaveFailed(!saveProgress(next));
    dispatch({ type: "rate", rating });
  }

  return (
    <section
      className="practice flashcards"
      hidden={!visible}
      aria-label={t("Flashcards")}
    >
      {session && <p className="session-scope">{scopeLabel}</p>}
      {!session ? (
        <>
          <div className="flashcard-setup">
            <h2 ref={heading} tabIndex={-1}>
              {t("Choose your deck")}
            </h2>
            <div className="flashcard-selectors">
              <label
                className="flashcard-document"
                htmlFor="flashcard-document"
              >
                <span>{t("Document")}</span>
                <select
                  id="flashcard-document"
                  value={doc.manifest.documentId}
                  onChange={(e) => {
                    speech.stop();
                    onDocument(e.target.value);
                  }}
                >
                  {documents.map((manifest) => (
                    <option
                      key={manifest.documentId}
                      value={manifest.documentId}
                    >
                      {documentTitle(manifest, language)}
                    </option>
                  ))}
                </select>
              </label>
              <StudyScope
                pages={doc.manifest.pages}
                pageNumber={pageNumber}
                onChange={(page) => {
                  speech.stop();
                  onScope(page);
                }}
              />
              <label htmlFor="flashcard-limit">
                <span>{t("Cards this session")}</span>
                <select
                  id="flashcard-limit"
                  value={limit}
                  onChange={(e) => onLimit(Number(e.target.value))}
                >
                  {[10, 20, 50].map((n) => (
                    <option key={n} value={n}>
                      {t("{count} cards", { count: n })}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flashcard-start-row">
              <p className="flashcard-counts">
                {t("{practice} to practise · {fresh} new · {total} cards", {
                  practice: practiceCount,
                  fresh: newCount,
                  total: deck.length,
                })}
              </p>
              <button
                className="primary"
                disabled={!sessionCount}
                onClick={() =>
                  dispatch({
                    type: "start",
                    cards: shuffledSessionQueue(deck, progress, limit),
                  })
                }
              >
                {t("Study {count} cards", { count: sessionCount })}
                <span aria-hidden="true"> ↗</span>
              </button>
            </div>
            {deck.length === 0 ? (
              <p role="status">
                {t(
                  "No reviewed flashcards are available for this selection. Choose another page or the whole document.",
                )}
              </p>
            ) : null}
            <details className="flashcard-help">
              <summary>{t("How flashcards work")}</summary>
              <p>
                {t(
                  "Tap a card to reveal its meaning. Your ratings help choose which words and characters to bring back in future sessions.",
                )}
              </p>
              <p>
                {t(
                  "Only reviewed Hanzi characters and words of up to four characters from prepared pages are included. Repeated meanings share one card.",
                )}
              </p>
              <p>
                {t(
                  "Your recall ratings are saved in this browser. Words that need practice appear more often; every card stays available.",
                )}
              </p>
            </details>
            {visible && deck.length > 0 && (
              <FlashcardGrid
                items={scoreDeck(deck, progress)}
                doc={doc}
                speech={speech}
                font={hanziFont}
              />
            )}
          </div>
        </>
      ) : complete ? (
        <>
          <p className="eyebrow">{t("SESSION COMPLETE")}</p>
          <h2 ref={heading} tabIndex={-1}>
            {t("Session summary")}
          </h2>
          <p>
            {t("{count} reviews completed · {again} retries", {
              count: session.index,
              again: session.again,
            })}
          </p>
          {visible && (
            <FlashcardGrid
              items={scoreSession(session)}
              doc={doc}
              speech={speech}
              font={hanziFont}
              sessionOnly
            />
          )}
          <div className="setup-actions">
            <button
              className="primary"
              onClick={() => {
                dispatch({ type: "clear" });
              }}
            >
              {t("Back to deck")}
            </button>
          </div>
        </>
      ) : (
        card && (
          <>
            <div className="practice-header-row">
              <p className="eyebrow" aria-live="polite">
                {t("CARD {current} · {remaining} remaining", {
                  current: session.index + 1,
                  remaining: session.queue.length - session.index,
                })}
              </p>
              <button
                onClick={() => {
                  speech.stop();
                  setDetailsOpen(false);
                  dispatch({ type: "finish" });
                }}
              >
                {t("End session")}
              </button>
            </div>
            <progress
              aria-label={t("Session progress")}
              value={session.index}
              max={session.queue.length}
            />
            <div className="flashcard-stage">
              <button
                key={`${card.id}:${session.index}`}
                ref={revealButton}
                type="button"
                className={`flip-card${revealed ? " is-flipped" : ""}`}
                aria-label={revealed ? t("Show character") : t("Reveal answer")}
                aria-describedby={
                  revealed
                    ? "flashcard-back-content"
                    : "flashcard-front-content"
                }
                aria-expanded={revealed}
                onClick={() => dispatch({ type: "flip" })}
              >
                <span className="flip-card-inner">
                  <span
                    className="flip-card-side flip-card-front"
                    aria-hidden={revealed}
                  >
                    <span className="flip-card-meta">
                      {t("Page {value0}", { value0: card.pageNumber })}
                      <span aria-hidden="true"> / {t("Hanzi")}</span>
                    </span>
                    <span
                      id="flashcard-front-content"
                      className="flashcard-hanzi"
                      lang="zh-CN"
                    >
                      <FlashcardHanzi form={card.entry.form} font={hanziFont} />
                    </span>
                    <span className="flip-card-hint">
                      <span aria-hidden="true">↻ </span>
                      {t("Tap to reveal")}
                    </span>
                  </span>
                  <span
                    className="flip-card-side flip-card-back"
                    aria-hidden={!revealed}
                  >
                    <span className="flip-card-meta">
                      {t("Meaning")}
                      <span lang="zh-CN">
                        <FlashcardHanzi
                          form={card.entry.form}
                          font={hanziFont}
                        />
                      </span>
                    </span>
                    <span
                      id="flashcard-back-content"
                      className="flashcard-answer-content"
                    >
                      <span
                        className="flashcard-meaning"
                        lang={doc.manifest.translationLanguage}
                      >
                        {card.entry.meaning}
                      </span>
                      {card.entry.pronunciations
                        .filter((p) => p.reviewStatus === "reviewed")
                        .map((p, i) => (
                          <span className="flashcard-pronunciation" key={i}>
                            <span>
                              {p.system === "pinyin"
                                ? "Pinyin"
                                : p.system === "ipa"
                                  ? t("Phonetic transcription · IPA")
                                  : p.system}
                            </span>{" "}
                            {p.value}
                          </span>
                        ))}
                    </span>
                    <span className="flip-card-hint">
                      <span aria-hidden="true">↻ </span>
                      {t("Tap to turn back")}
                    </span>
                  </span>
                </span>
              </button>
              {revealed && (
                <button
                  ref={infoButton}
                  type="button"
                  className="flashcard-info icon-control"
                  aria-label={t("Learning details")}
                  title={t("Learning details")}
                  aria-haspopup="dialog"
                  onClick={() => setDetailsOpen(true)}
                >
                  <span aria-hidden="true">ⓘ</span>
                </button>
              )}
            </div>
            <div className="flashcard-tools">
              <PronunciationButton
                speech={speech}
                text={card.entry.speechTarget || card.entry.form}
              />
            </div>
            {!speech.available && (
              <p className="setup-hint">
                {t(
                  "Pronunciation is unavailable. A Mandarin voice on your device is needed.",
                )}
              </p>
            )}
            {speech.failed && <p role="status">{speech.status}</p>}
            {revealed && (
              <fieldset
                className="flashcard-rating"
                aria-describedby="flashcard-rating-help"
              >
                <legend>{t("How well did you remember?")}</legend>
                <p className="flashcard-rating-help" id="flashcard-rating-help">
                  {t(
                    "Your choice tells the app which words and characters to repeat in future sessions.",
                  )}
                </p>
                <div className="flashcard-ratings">
                  {(["again", "hard", "good", "easy"] as const).map(
                    (rating) => {
                      return (
                        <button
                          key={rating}
                          className={rating === "good" ? "primary" : ""}
                          onClick={() => rate(rating)}
                        >
                          {t(
                            (
                              {
                                again: "Again",
                                hard: "Hard",
                                good: "Good",
                                easy: "Easy",
                              } as const
                            )[rating],
                          )}
                          <small>
                            {t(
                              (
                                {
                                  again: "Repeat this session",
                                  hard: "More practice",
                                  good: "Regular practice",
                                  easy: "Less practice",
                                } as const
                              )[rating],
                            )}
                          </small>
                        </button>
                      );
                    },
                  )}
                </div>
              </fieldset>
            )}
          </>
        )
      )}
      {visible && revealed && detailsOpen && card && (
        <FlashcardDetails
          key={`${card.id}:${session?.index}`}
          doc={doc}
          card={card}
          speech={speech}
          onClose={() => {
            setDetailsOpen(false);
            requestAnimationFrame(() =>
              infoButton.current?.focus({ preventScroll: true }),
            );
          }}
        />
      )}
      {saveFailed && (
        <p className="banner" role="alert">
          {t(
            "Your recall ratings could not be saved. Allow browser storage to remember which cards need practice.",
          )}
        </p>
      )}
    </section>
  );
}
