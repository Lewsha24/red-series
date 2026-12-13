"use client";

export type WatchProgress = {
  seriesSlug: string;
  seriesTitle: string;
  posterUrl: string;
  episodeId: string;
  episodeTitle: string;
  seasonNumber: number;
  episodeNumber: number;
  position: number;
  duration: number;
  updatedAt: number;
};

const PROGRESS_KEY = "red:progress:v1";
const LIST_KEY = "red:list:v1";
const PROGRESS_EVENT = "red:progress";
const LIST_EVENT = "red:list";

const EMPTY_PROGRESS: WatchProgress[] = [];
const EMPTY_LIST: string[] = [];

let progressCache: WatchProgress[] | null = null;
let listCache: string[] | null = null;

function isBrowser() {
  return typeof window !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode); progress is non-critical.
  }
}

export function getProgress(): WatchProgress[] {
  if (!progressCache) {
    progressCache = readJson<WatchProgress[]>(PROGRESS_KEY, []).sort(
      (a, b) => b.updatedAt - a.updatedAt,
    );
  }
  return progressCache;
}

export function getServerProgress(): WatchProgress[] {
  return EMPTY_PROGRESS;
}

export function saveProgress(entry: Omit<WatchProgress, "updatedAt">) {
  if (!isBrowser()) return;
  const rest = getProgress().filter((item) => item.episodeId !== entry.episodeId);
  const next = [{ ...entry, updatedAt: Date.now() }, ...rest].slice(0, 12);
  progressCache = next;
  writeJson(PROGRESS_KEY, next);
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

export function removeProgress(episodeId: string) {
  if (!isBrowser()) return;
  const next = getProgress().filter((item) => item.episodeId !== episodeId);
  progressCache = next;
  writeJson(PROGRESS_KEY, next);
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

export function subscribeProgress(callback: () => void) {
  if (!isBrowser()) return () => {};
  const handler = () => {
    progressCache = null;
    callback();
  };
  window.addEventListener(PROGRESS_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function getWatchlist(): string[] {
  if (!listCache) {
    listCache = readJson<string[]>(LIST_KEY, []);
  }
  return listCache;
}

export function getServerWatchlist(): string[] {
  return EMPTY_LIST;
}

export function toggleWatchlist(slug: string) {
  if (!isBrowser()) return false;
  const list = getWatchlist();
  const next = list.includes(slug)
    ? list.filter((item) => item !== slug)
    : [slug, ...list];
  listCache = next;
  writeJson(LIST_KEY, next);
  window.dispatchEvent(new Event(LIST_EVENT));
  return next.includes(slug);
}

export function isInWatchlist(slug: string) {
  return getWatchlist().includes(slug);
}

export function subscribeWatchlist(callback: () => void) {
  if (!isBrowser()) return () => {};
  const handler = () => {
    listCache = null;
    callback();
  };
  window.addEventListener(LIST_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(LIST_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
