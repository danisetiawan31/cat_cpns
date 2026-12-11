"use client";

import { useMemo, useSyncExternalStore } from "react";

import { grade, type Attempt } from "@/lib/tryout/attempt";
import { addScore, parseHistory, type ScoreRecord } from "@/lib/tryout/history";

const STORAGE_KEY = "latihan-cat:tryout-history";
const listeners = new Set<() => void>();

function load(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Mencatat nilai tryout yang sudah dinilai. Memanggilnya dua kali tidak berpengaruh. */
export function recordScore(attempt: Attempt) {
  if (!attempt.results) return;
  const { score, maxScore } = grade(attempt);
  const history = parseHistory(load());
  const next = addScore(history, {
    endsAt: attempt.endsAt,
    finishedAt: attempt.finishedAt ?? attempt.endsAt,
    score,
    maxScore,
  });
  if (next === history) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return; // Riwayat hanya tambahan; tanpa penyimpanan, tryout tetap jalan.
  }
  listeners.forEach((listener) => listener());
}

export function useHistory(): ScoreRecord[] {
  const raw = useSyncExternalStore(subscribe, load, () => null);
  return useMemo(() => parseHistory(raw), [raw]);
}
