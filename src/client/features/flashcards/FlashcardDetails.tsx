import { useEffect, useRef, useState } from "react";
import type { StudyDocument } from "../../../contracts/content.ts";
import { useI18n } from "../../i18n/I18n.tsx";
import { LearningDetails } from "../learning-details/LearningDetails.tsx";
import type { Speech } from "../speech/useSpeech.ts";
import type { Flashcard } from "./model.ts";

/** Reuse the reader's contextual explanations, parts, tones, strokes and history.
 * A native modal keeps focus inside while leaving the review session untouched. */
export function FlashcardDetails({
  doc,
  card,
  speech,
  onClose,
  onPractise,
}: {
  doc: StudyDocument;
  card: Flashcard;
  speech: Speech;
  onClose: () => void;
  onPractise: (pageNumber: number, annotationId: string) => void;
}) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const details = useRef<HTMLElement>(null);
  const [annotationId, setAnnotationId] = useState(card.annotationId);
  const page = doc.manifest.pages.find((p) => p.pageNumber === card.pageNumber);
  const content = page && doc.pages[page.id];
  const active = content?.annotations.annotations.find(
    (a) => a.id === annotationId,
  );
  const entry = content?.entries.entries.find((e) => e.id === active?.entryId);

  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    details.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      modal?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    details.current?.focus({ preventScroll: true });
  }, [annotationId]);

  return (
    <dialog
      ref={dialog}
      className="flashcard-dialog"
      aria-label={t("Learning details")}
      onCancel={(event) => {
        event.preventDefault();
        speech.stop();
        onClose();
      }}
    >
      {entry && active && content && page ? (
        <LearningDetails
          key={active.id}
          entry={entry}
          active={active}
          content={content}
          speech={speech}
          reference={`${doc.manifest.documentId}:${page.id}:annotation:${active.id}@r${doc.manifest.contentRevision}`}
          visible
          detailsRef={details}
          onClose={() => {
            speech.stop();
            onClose();
          }}
          choose={(annotation) => {
            speech.stop();
            setAnnotationId(annotation.id);
            details.current?.scrollTo({ top: 0 });
          }}
          onPractise={() => {
            speech.stop();
            onClose();
            onPractise(card.pageNumber, active.id);
          }}
        />
      ) : (
        <>
          <p>{t("Learning details are unavailable for this card.")}</p>
          <button onClick={onClose}>{t("Close learning details")}</button>
        </>
      )}
    </dialog>
  );
}
