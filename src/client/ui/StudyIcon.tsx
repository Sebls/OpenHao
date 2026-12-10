export function StudyIcon({
  kind,
}: {
  kind: "general" | "voice" | "reader" | "flashcards";
}) {
  return (
    <svg
      className="study-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {kind === "general" && (
        <>
          <path d="M4 7h16M4 17h16" />
          <circle cx="9" cy="7" r="2" fill="var(--surface)" />
          <circle cx="15" cy="17" r="2" fill="var(--surface)" />
        </>
      )}
      {kind === "voice" && (
        <>
          <path d="m11 5-6 4H2v6h3l6 4ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14" />
        </>
      )}
      {kind === "reader" && (
        <>
          <path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1ZM12 5v15" />
        </>
      )}
      {kind === "flashcards" && (
        <>
          <path d="m8 3 12 3 1 4M5 5l15 3" />
          <rect x="3" y="10" width="17" height="11" rx="2" />
          <path d="M8 15h7M8 18h4" />
        </>
      )}
    </svg>
  );
}
