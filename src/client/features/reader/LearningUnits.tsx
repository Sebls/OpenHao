import { ChineseText } from "../../ui/ChineseText.tsx";
import { useI18n } from "../../i18n/I18n.tsx";
import { translateContent } from "../../i18n/content.ts";
import type { MouseEvent } from "react";
import type { Annotation, PageContent } from "../../../contracts/content.ts";
import { pinyin } from "../learning-details/pronunciation.ts";
export function LearningUnits({
  content,
  unitKind,
  onUnitKindChange,
  active,
  choose,
}: {
  content: PageContent;
  unitKind: string;
  onUnitKindChange: (kind: string) => void;
  active: Annotation | null;
  choose: (annotation: Annotation, event?: MouseEvent<HTMLElement>) => void;
}) {
  const { t, language } = useI18n();
  const entries = new Map(
    content.entries.entries.map((entry) => [entry.id, entry]),
  );
  const annotations = content.annotations.annotations.filter(
    (a) => a.reviewStatus === "reviewed",
  );
  const occurrences = new Map<string, string[]>();
  for (const annotation of annotations) {
    const key = JSON.stringify([
      annotation.kind,
      entries.get(annotation.entryId)?.form,
    ]);
    const ids = occurrences.get(key) ?? [];
    ids.push(annotation.id);
    occurrences.set(key, ids);
  }
  return (
    <section className="companion">
      <details open>
        <summary>{t("Learning units")}</summary>
        <p>
          {t("Select a word on the page or explore the same material below.")}
        </p>
        <label>
          {t("Explore")}{" "}
          <select
            id="unit-kind"
            value={unitKind}
            onChange={(e) => onUnitKindChange(e.target.value)}
          >
            <option value="word">{t("Words")}</option>
            <option value="character">{t("Characters")}</option>
            <option value="sentence">{t("Sentences")}</option>
            <option value="all">{t("All units")}</option>
          </select>
        </label>
        <div
          className="units"
          tabIndex={0}
          role="region"
          aria-label={t("Scrollable learning units")}
        >
          {annotations.map((a) => {
            const e = entries.get(a.entryId);
            const sameForm = occurrences.get(
              JSON.stringify([a.kind, e?.form]),
            )!;
            const occurrence =
              sameForm.length > 1 ? sameForm.indexOf(a.id) + 1 : null;
            return (
              <button
                key={a.id}
                data-unit-kind={a.kind}
                hidden={unitKind !== "all" && a.kind !== unitKind}
                aria-pressed={active?.id === a.id}
                onClick={(event) => choose(a, event)}
              >
                <span lang="zh-CN">
                  <ChineseText text={e?.form} />
                </span>
                <small>{pinyin(e)}</small>
                {occurrence && (
                  <small>
                    {t("Occurrence {current} of {total}", {
                      current: occurrence,
                      total: sameForm.length,
                    })}
                  </small>
                )}
              </button>
            );
          })}
        </div>
      </details>
      <details>
        <summary>{t("Transcription")}</summary>
        {content.review.issues.length > 0 && (
          <p className="coverage">
            {t(
              "Some small decorative text is not transcribed; see coverage notes below.",
            )}
          </p>
        )}
        <pre
          lang="zh-CN"
          tabIndex={0}
          role="region"
          aria-label={t("Scrollable transcription")}
        >
          <ChineseText text={content.text} />
        </pre>
      </details>
      <details>
        <summary>{t("Page coverage notes")}</summary>
        {content.review.issues.map((i, n) => (
          <p key={n}>
            {translateContent(i.reason || i.message || "", language)}
          </p>
        ))}
      </details>
    </section>
  );
}
