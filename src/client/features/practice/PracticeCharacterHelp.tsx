import { ChineseText } from "../../ui/ChineseText.tsx";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  Annotation,
  Manifest,
  PageContent,
  Question,
} from "../../../contracts/content.ts";
import { useI18n } from "../../i18n/I18n.tsx";
import { LearningDetails } from "../learning-details/LearningDetails.tsx";
import { pinyin } from "../learning-details/pronunciation.ts";
import type { Speech } from "../speech/useSpeech.ts";
import {
  practiceCharacters,
  practiceCharacterAnnotation,
} from "./characterHelp.ts";

type Selection = { character: string; id: string; trigger: HTMLButtonElement };

/** Help owns only presentation state and never dispatches practice actions. */
export function PracticeCharacterHelp({
  question,
  manifest,
  pages,
  speech,
  children,
}: {
  question: Question;
  manifest: Manifest;
  pages: Record<string, PageContent>;
  speech: Speech;
  children: (
    renderText: (text: string, location: string) => ReactNode,
  ) => ReactNode;
}) {
  const { t } = useI18n();
  const helpId = useId();
  const characters = useMemo(
    () => practiceCharacters(question, pages),
    [question, pages],
  );
  const [selected, setSelected] = useState<Selection | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [detailAnnotation, setDetailAnnotation] = useState<Annotation | null>(
    null,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const details = useRef<HTMLElement>(null);
  const item = selected && characters.get(selected.character);
  const active = item
    ? (detailAnnotation ??
      practiceCharacterAnnotation(question, item.content, item.entry))
    : undefined;
  const detailEntry =
    item &&
    (detailAnnotation
      ? item.content.entries.entries.find(
          (entry) => entry.id === detailAnnotation.entryId,
        )
      : item.entry);

  useEffect(() => {
    if (!expanded) return;
    details.current?.focus({ preventScroll: true });
    details.current?.scrollTo({ top: 0 });
  }, [detailAnnotation, expanded]);

  useEffect(() => {
    if (!expanded) return;
    const modal = dialog.current;
    modal?.showModal();
    details.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      modal?.close();
      document.body.style.overflow = previousOverflow;
      selected?.trigger.focus({ preventScroll: true });
    };
  }, [expanded, selected]);

  const close = () => {
    speech.stop();
    setExpanded(false);
    setDetailAnnotation(null);
    setSelected(null);
    selected?.trigger.focus({ preventScroll: true });
  };
  const renderText = (text: string, location: string) =>
    text.split(/(\p{Script=Han})/u).map((character, index) => {
      if (!characters.has(character))
        return <ChineseText key={index} text={character} />;
      const id = `${location}:${index}`;
      return (
        <button
          key={id}
          type="button"
          className="practice-character"
          lang="zh-CN"
          aria-label={t("Character help: {character}", {
            character,
          })}
          aria-expanded={selected?.id === id}
          aria-controls={selected?.id === id ? helpId : undefined}
          onKeyDown={(event) => {
            if (event.key === "Escape" && selected?.id === id) close();
          }}
          onClick={(event) => {
            // A help button inside an answer label must not select that answer.
            event.preventDefault();
            event.stopPropagation();
            if (selected?.id === id) close();
            else {
              speech.stop();
              setExpanded(false);
              setDetailAnnotation(null);
              setSelected({ character, id, trigger: event.currentTarget });
            }
          }}
        >
          <ChineseText text={character} />
        </button>
      );
    });

  const rect = selected?.trigger.getBoundingClientRect();
  return (
    <>
      {children(renderText)}
      {item && selected && !expanded && (
        <div
          id={helpId}
          className="practice-character-help"
          role="region"
          aria-label={t("Character help")}
          style={{
            left: Math.max(
              8,
              Math.min(rect?.left ?? 8, window.innerWidth - 248),
            ),
            top: Math.max(
              8,
              Math.min((rect?.bottom ?? 0) + 8, window.innerHeight - 100),
            ),
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >
          <span lang="zh-Latn">
            {pinyin(item.entry) || t("Pinyin unavailable")}
          </span>
          <button
            type="button"
            className="icon-control"
            aria-label={t("Character details")}
            onClick={() => setExpanded(true)}
          >
            <span aria-hidden="true">ⓘ</span>
          </button>
          <button
            type="button"
            aria-label={t("Close character help")}
            onClick={close}
          >
            ×
          </button>
        </div>
      )}
      {expanded && item && detailEntry && (
        <dialog
          ref={dialog}
          id={helpId}
          className="flashcard-dialog"
          aria-label={t("Character details")}
          onCancel={(event) => {
            event.preventDefault();
            close();
          }}
        >
          <LearningDetails
            key={active?.id ?? detailEntry.id}
            entry={detailEntry}
            active={active}
            content={item.content}
            speech={speech}
            reference={
              active
                ? `${manifest.documentId}:${active.anchors[0].pageId}:annotation:${active.id}@r${manifest.contentRevision}`
                : ""
            }
            visible
            detailsRef={details}
            onClose={close}
            closeLabel={t("Close character help")}
            choose={(annotation) => {
              speech.stop();
              setDetailAnnotation(annotation);
            }}
          />
        </dialog>
      )}
    </>
  );
}
