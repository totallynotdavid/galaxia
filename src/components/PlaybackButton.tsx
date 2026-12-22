import { setPlayback, usePlayback } from "../playback.ts";
import "./PlaybackButton.css";

export function PlaybackButton() {
  const playing = usePlayback();
  const label = playing ? "Pausar videos" : "Reproducir videos";

  return (
    <button
      type="button"
      className="playback"
      aria-label={label}
      title={label}
      onClick={() => setPlayback(!playing)}
    >
      <svg
        viewBox="0 0 12 12"
        width="12"
        height="12"
        fill="currentColor"
        aria-hidden="true"
      >
        {playing ? (
          <path d="M2.5 2h2.25v8H2.5zM7.25 2H9.5v8H7.25z" />
        ) : (
          <path d="M3.25 1.75v8.5L10.25 6z" />
        )}
      </svg>
    </button>
  );
}
