import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "../i18n/I18n.tsx";
import type { Locale } from "../i18n/messages.ts";
import { HeaderAction, LanguageIcon } from "./HeaderAction.tsx";

export function LanguageMenu({
  onChange,
}: {
  onChange: (locale: Locale) => void;
}) {
  const { t, language } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    root.current
      ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      ?.focus();
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  return (
    <div
      ref={root}
      className="language-menu"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <HeaderAction
        ref={trigger}
        label={t("Language")}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <LanguageIcon />
      </HeaderAction>
      {open && (
        <div
          id={id}
          className="language-options"
          role="group"
          aria-label={t("Site language")}
        >
          <p>{t("Language")}</p>
          {(["en", "fr"] as const).map((next) => (
            <button
              key={next}
              type="button"
              lang={next}
              aria-pressed={language === next}
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
                onChange(next);
              }}
            >
              <span>{next === "en" ? "English" : "Français"}</span>
              <span aria-hidden="true">{language === next ? "✓" : ""}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
