import { useSyncExternalStore } from "react";

const key = "videos";
const listeners = new Set<() => void>();
let chosen: string | null | undefined;

/** Storage throws when the browser blocks it; the choice then lasts the visit. */
function readChoice() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveChoice(value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

/** Clips play unless the visitor asks for less motion or less data. */
function allowedByDefault() {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !connection?.saveData
  );
}

function isPlaying() {
  if (chosen === undefined) chosen = readChoice();
  return chosen ? chosen === "play" : allowedByDefault();
}

function subscribe(listener: () => void) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  listeners.add(listener);
  motion.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    motion.removeEventListener("change", listener);
  };
}

/** One switch for every clip on the site. */
export function usePlayback() {
  return useSyncExternalStore(subscribe, isPlaying, () => true);
}

export function setPlayback(playing: boolean) {
  chosen = playing ? "play" : "pause";
  saveChoice(chosen);
  for (const listener of listeners) listener();
}
