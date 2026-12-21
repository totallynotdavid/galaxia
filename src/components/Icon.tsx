import type { Entry } from "../types.ts";
import "./Icon.css";

export function Icon({ entry }: { entry: Entry }) {
  if (entry.icon)
    return (
      <img
        className="icon"
        src={`${import.meta.env.BASE_URL}${entry.icon}`}
        width="28"
        height="28"
        alt=""
        loading="lazy"
      />
    );
  return (
    <span className="icon icon-letter" aria-hidden="true">
      {entry.name.slice(0, 1).toUpperCase()}
    </span>
  );
}
