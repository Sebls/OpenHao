import type { Manifest } from "../../contracts/content.ts";
import { useI18n } from "../i18n/I18n.tsx";

export function StudyScope({
  pages,
  pageNumber,
  onChange,
}: {
  pages: Manifest["pages"];
  pageNumber?: number;
  onChange: (pageNumber?: number) => void;
}) {
  const { t } = useI18n();
  return (
    <label className="study-scope">
      <span>{t("Study material")}</span>
      <select
        value={pageNumber ?? "all"}
        onChange={(event) =>
          onChange(
            event.target.value === "all"
              ? undefined
              : Number(event.target.value),
          )
        }
      >
        <option value="all">{t("Whole document")}</option>
        {pages.map((page) => (
          <option key={page.id} value={page.pageNumber}>
            {t("Page {value0}", { value0: page.pageNumber })}
            {page.state !== "ready" ? t(" · Not prepared") : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
