// The visitor's saved listings, as slugs in this browser's local storage.
import { useSyncExternalStore } from "react";

const KEY = "favorites";
const listeners = new Set<() => void>();

// Holds the list when the browser refuses storage.
let memory: string | null = null;
let parsedFrom: string | null = null;
let parsed: readonly string[] = [];

function stored(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return memory;
  }
}

// Returns the same array until the stored text changes.
function snapshot(): readonly string[] {
  const raw = stored();
  if (raw === parsedFrom) return parsed;
  parsedFrom = raw;
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    parsed = Array.isArray(value)
      ? value.filter((item) => typeof item === "string")
      : [];
  } catch {
    parsed = [];
  }
  return parsed;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab of this site changed the list.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function toggleFavorite(slug: string) {
  const current = snapshot();
  memory = JSON.stringify(
    current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [...current, slug],
  );
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // The list then lasts until the page closes.
  }
  for (const listener of listeners) listener();
}

// null on the server and during hydration, when the list is unknown.
export function useFavorites(): readonly string[] | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
