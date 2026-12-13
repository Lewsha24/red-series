"use client";

import { useSyncExternalStore } from "react";
import {
  getProgress,
  getServerProgress,
  getServerWatchlist,
  getWatchlist,
  subscribeProgress,
  subscribeWatchlist,
  type WatchProgress,
} from "@/lib/progress";

export function useWatchProgress(): WatchProgress[] {
  return useSyncExternalStore(
    subscribeProgress,
    getProgress,
    getServerProgress,
  );
}

export function useWatchlist(): string[] {
  return useSyncExternalStore(
    subscribeWatchlist,
    getWatchlist,
    getServerWatchlist,
  );
}
