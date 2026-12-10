// The visitor's saved listings, as slugs in this browser's local storage. A
// signed-in visitor's account holds the list, and this browser mirrors it.
import { useSyncExternalStore } from "react";

import { SIGNED_IN_COOKIE } from "@/lib/signed-in";

import { updateFavoritesAction } from "./actions";

const KEY = "favorites";
// Set once this browser's list is part of an account.
const SYNCED = "favorites:synced";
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

function write(slugs: readonly string[]) {
  memory = JSON.stringify(slugs);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // The list then lasts until the page closes.
  }
  for (const listener of listeners) listener();
}

const signedIn = () =>
  document.cookie.split("; ").includes(`${SIGNED_IN_COOKIE}=1`);

function synced(): boolean {
  try {
    return localStorage.getItem(SYNCED) !== null;
  } catch {
    return false;
  }
}

function markSynced(value: boolean) {
  try {
    if (value) localStorage.setItem(SYNCED, "1");
    else localStorage.removeItem(SYNCED);
  } catch {
    // Without storage the list is merged again on the next page.
  }
}

// Changes go to the account one at a time, and its answer replaces the local
// list only when none is left to send.
let queue: Promise<void> = Promise.resolve();
let pending = 0;

function send(add: readonly string[], remove: readonly string[]) {
  pending += 1;
  queue = queue.then(async () => {
    try {
      const list = await updateFavoritesAction({ add, remove });
      if (list && pending === 1) {
        write(list);
        markSynced(true);
      }
    } catch (error) {
      console.error("Favorites were not saved to the account", error);
    } finally {
      pending -= 1;
    }
  });
}

// The account's list leaves this browser when its owner does.
export function forgetFavorites() {
  if (!synced()) return;
  markSynced(false);
  write([]);
}

let started = false;

// Once per page load. A first sign-in adds this browser's list to the account.
function start() {
  if (started) return;
  started = true;
  if (!signedIn()) forgetFavorites();
  else send(synced() ? [] : snapshot(), []);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  // Another tab of this site changed the list.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function toggleFavorite(slug: string) {
  const current = snapshot();
  const removing = current.includes(slug);
  write(
    removing ? current.filter((item) => item !== slug) : [...current, slug],
  );
  if (signedIn()) send(removing ? [] : [slug], removing ? [slug] : []);
}

// null on the server and during hydration, when the list is unknown.
export function useFavorites(): readonly string[] | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
