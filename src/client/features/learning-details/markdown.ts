import type {
  Annotation,
  Entry,
  PageContent,
} from "../../../contracts/content.ts";
import { translateContent } from "../../i18n/content.ts";
import { translator, type Locale } from "../../i18n/messages.ts";
import type { CharacterHistoryRecord } from "./historyData.ts";
import { toneSyllables } from "./tones.ts";

// Export authored text, including collapsed sections, without interface controls
// or generated linguistic claims. Source identity remains useful for follow-up.
const plain = (value: string) => value.replace(/[\\`*_[\]<>#]/g, "\\$&");
export function learningDetailsMarkdown({
  entry,
  active,
  content,
  reference,
  language,
  history,
}: {
  entry: Entry;
  active?: Annotation;
  content: PageContent;
  reference: string;
  language: Locale;
  history?: CharacterHistoryRecord;
}): string {
  const t = translator(language);
  const sections = [
    `# ${plain(entry.form)}`,
    `${t(entry.kind)} · ${plain(entry.meaning)}`,
  ];
  const pronunciations = entry.pronunciations.filter(
    (p) => p.reviewStatus === "reviewed",
  );
  if (pronunciations.length)
    sections.push(
      pronunciations
        .map(
          (p) =>
            `- ${p.system === "pinyin" ? "Pinyin" : p.system === "ipa" ? t("Phonetic transcription · IPA") : plain(p.system)}: ${plain(p.value)}`,
        )
        .join("\n"),
    );
  if (entry.pronunciationNote) sections.push(plain(entry.pronunciationNote));
  if (entry.explanation) sections.push(plain(entry.explanation));
  const tones = toneSyllables(entry);
  if (tones.length)
    sections.push(
      `## ${t("Pitch guide")}\n\n` +
        tones
          .map(
            (s) =>
              `- ${plain(s.character)} · ${plain(s.pinyin)} · ${s.tone === 0 ? t("Neutral") : t("Tone {value0}", { value0: s.tone })}`,
          )
          .join("\n"),
    );
  const parts = entry.constituentIds?.flatMap((id) => {
    const part = content.entries.entries.find(
      (candidate) => candidate.id === id,
    );
    return part ? [`- ${plain(part.form)}: ${plain(part.meaning)}`] : [];
  });
  if (parts?.length)
    sections.push(`## ${t("Explore the parts")}\n\n${parts.join("\n")}`);
  if (entry.grammar)
    sections.push(`## ${t("How it works")}\n\n${plain(entry.grammar)}`);
  if (history) {
    const text = (value: string) => plain(translateContent(value, language));
    const lines = [
      history.meaning && text(history.meaning),
      history.forms
        .map(
          (form) =>
            `- ${text(form.label)}${form.period ? ` · ${text(form.period)}` : ""}`,
        )
        .join("\n"),
      `- ${t("Modern")}: ${plain(entry.form)}`,
      history.origin && text(history.origin.text),
      history.origin?.sources
        .map(
          (source) =>
            `- ${text(source.label)}: <${source.url.replace(/</g, "%3C").replace(/>/g, "%3E")}>`,
        )
        .join("\n"),
    ].filter(Boolean);
    sections.push(`## ${t("Character history")}\n\n${lines.join("\n\n")}`);
  }
  if (active) {
    const lines = content.layout.lines.filter((line) =>
      active.anchors.some(
        (anchor) => line.start < anchor.end && line.end > anchor.start,
      ),
    );
    const source = lines.length
      ? lines.map((line) => line.exactText)
      : active.anchors.map((anchor) => anchor.exactText);
    if (source.some(Boolean))
      sections.push(
        `## ${t("In the original")}\n\n` +
          source
            .flatMap((line) => line.split("\n"))
            .map((line) => `> ${plain(line)}`)
            .join("\n"),
      );
  }
  if (reference)
    sections.push(`## ${t("Source reference")}\n\n${plain(reference)}`);
  return sections.join("\n\n") + "\n";
}
