import { ChineseText } from "../../ui/ChineseText.tsx";
import { useI18n } from "../../i18n/I18n.tsx";
import { translateContent } from "../../i18n/content.ts";
import React from "react";
import type { Entry } from "../../../contracts/content.ts";
import {
  SequenceLayoutControls,
  useSequenceLayout,
  useSequenceOverflow,
} from "../../ui/SequenceLayout.tsx";
import { historyByCharacter } from "./historyData.ts";

export function CharacterHistory({
  entry,
  formsOnly = false,
}: {
  entry: Entry;
  formsOnly?: boolean;
}) {
  const { t, language } = useI18n();
  const character = entry.form;
  const history = historyByCharacter.get(character);
  const { ref, overflows } = useSequenceOverflow(
    (history?.forms.length ?? 0) + 1,
    88,
  );
  const [preferredLayout, changeLayout] = useSequenceLayout(
    "reader.character-history-layout",
  );
  const layout = overflows ? preferredLayout : "row";
  if (!history) return null;

  const { assetPath, forms, meaning, origin } = history;
  return (
    <details className="character-history">
      <summary>{t("Character history")}</summary>
      {!formsOnly && meaning && (
        <figure className="history-meaning">
          <img
            src={`${assetPath}meaning.svg`}
            alt=""
            width="52"
            height="52"
            loading="lazy"
          />
          <figcaption>
            <ChineseText text={translateContent(meaning, language)} />
          </figcaption>
        </figure>
      )}
      <div className="stroke-progression-header">
        <p className="field-label">{t("Character evolution")}</p>
        {overflows && (
          <SequenceLayoutControls
            label={t("Character history layout")}
            layout={layout}
            onChange={changeLayout}
            rowLabel={t("Scrolling row")}
            gridLabel={t("Grid")}
          />
        )}
      </div>
      <div
        ref={ref}
        className={`stroke-sequence history-sequence${layout === "grid" ? " is-grid" : ""}`}
        role="region"
        aria-label={
          !overflows
            ? t("Character forms")
            : layout === "row"
              ? t("Character forms, scroll horizontally for more")
              : t("Character forms in a grid")
        }
        tabIndex={overflows && layout === "row" ? 0 : undefined}
      >
        <ol>
          {forms.map((form) => (
            <li key={form.unified_id}>
              <figure>
                <div className="history-glyph">
                  <img src={`${assetPath}${form.file}`} alt="" loading="lazy" />
                </div>
                <figcaption>
                  <ChineseText text={translateContent(form.label, language)} />
                  {form.period && (
                    <span className="history-period">
                      <ChineseText
                        text={translateContent(form.period, language)}
                      />
                    </span>
                  )}
                </figcaption>
              </figure>
            </li>
          ))}
          <li>
            <figure>
              <div
                className="history-glyph history-modern"
                lang={
                  history.characters.indexOf(character) > 0
                    ? "zh-Hant"
                    : "zh-Hans"
                }
              >
                <ChineseText text={character} />
              </div>
              <figcaption>{t("Modern")}</figcaption>
            </figure>
          </li>
        </ol>
      </div>
      {!formsOnly && origin && (
        <div className="history-origin">
          <p>
            <ChineseText text={translateContent(origin.text, language)} />
          </p>
          <p className="history-sources">
            {origin.sources.map((source, index) => (
              <React.Fragment key={source.url}>
                {index > 0 && " · "}
                <a href={source.url} target="_blank" rel="noreferrer">
                  <ChineseText
                    text={translateContent(source.label, language)}
                  />{" "}
                  ↗
                </a>
              </React.Fragment>
            ))}
          </p>
        </div>
      )}
    </details>
  );
}
