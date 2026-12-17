"use client";

import { useMemo, useSyncExternalStore } from "react";

import type { TestTypeCode } from "@/lib/config";
import { grade, type Attempt } from "@/lib/tryout/attempt";
import { addScore, parseHistory, type ScoreRecord } from "@/lib/tryout/history";

const storageKey = (testType: TestTypeCode) => `latihan-cat:tryout-history:${testType}`;
const listeners = new Set<() => void>();

function load(testType: TestTypeCode): string | null {
  try {
    return localStorage.getItem(storageKey(testType));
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
export function recordScore(testType: TestTypeCode, attempt: Attempt) {
  if (!attempt.results) return;
  const { score, maxScore } = grade(attempt);
  const history = parseHistory(load(testType));
  const next = addScore(history, {
    endsAt: attempt.endsAt,
    finishedAt: attempt.finishedAt ?? attempt.endsAt,
    score,
    maxScore,
  });
  if (next === history) return;
  try {
    localStorage.setItem(storageKey(testType), JSON.stringify(next));
  } catch {
    return; // Riwayat hanya tambahan; tanpa penyimpanan, tryout tetap jalan.
  }
  listeners.forEach((listener) => listener());
}

export function useHistory(testType: TestTypeCode): ScoreRecord[] {
  const raw = useSyncExternalStore(subscribe, () => load(testType), () => null);
  return useMemo(() => parseHistory(raw), [raw]);
}
