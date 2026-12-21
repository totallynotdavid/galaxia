/** Arrow for a live site, clock for a Wayback Machine copy. */
export function LinkMark({ archived }: { archived: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      {archived ? (
        <path d="M8 4.75V8l2.25 1.5M13.25 8a5.25 5.25 0 1 1-10.5 0 5.25 5.25 0 0 1 10.5 0Z" />
      ) : (
        <path d="M5 4.5h6.5V11M11.25 4.75 4.5 11.5" />
      )}
    </svg>
  );
}
