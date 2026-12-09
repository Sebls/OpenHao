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
      {children}
    </button>
  );
}
