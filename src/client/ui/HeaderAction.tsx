import type { ComponentPropsWithRef } from "react";

export function SettingsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 3-.6 2.2-2 .9-2-.6-2 3.4 1.5 1.6-.2 2.2-1.6 1.5 2 3.5 2.2-.5 1.8 1.3.4 2.2h4l.6-2.2 2-.9 2 .6 2-3.4-1.5-1.6.2-2.2 1.6-1.5-2-3.5-2.2.5L14.4 5 14 3Z" />
      <circle cx="11.5" cy="11.5" r="3" />
    </svg>
  );
}
export function LanguageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 5h12M9 3v2M5 5c1 5 4 8 8 10M13 5c-1 5-4 8-9 11M13 21l4-11 4 11M14.5 17h5" />
    </svg>
  );
}
export function HeaderAction({
  label,
  children,
  className = "",
  ...props
}: ComponentPropsWithRef<"button"> & { label: string }) {
  return (
    <button
      type="button"
      {...props}
      className={`header-action ${className}`}
      aria-label={label}
    >
      <span className="header-action-label" aria-hidden="true">
        <span>{label}</span>
      </span>
      {children}
    </button>
  );
}
