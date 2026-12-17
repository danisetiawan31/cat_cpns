"use client";

import { useMemo, useSyncExternalStore } from "react";

import type { TestTypeCode } from "@/lib/config";
import { parseAttempt, type Attempt } from "@/lib/tryout/attempt";

// Tiap jenis tes punya tryout sendiri, jadi mengerjakan yang satu tidak menimpa yang lain.
const storageKey = (testType: TestTypeCode) => `latihan-cat:tryout:${testType}`;

// Dipakai bila browser menolak menyimpan (mis. penyimpanan penuh atau diblokir):
// tryout tetap jalan selama halaman terbuka.
const fallback = new Map<TestTypeCode, string | null>();
const listeners = new Set<() => void>();

function load(testType: TestTypeCode): string | null {
  if (fallback.has(testType)) return fallback.get(testType) ?? null;
  try {
    return localStorage.getItem(storageKey(testType));
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Perubahan dari tab lain.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function saveAttempt(testType: TestTypeCode, attempt: Attempt | null) {
  const raw = attempt && JSON.stringify(attempt);
  try {
    if (raw) localStorage.setItem(storageKey(testType), raw);
    else localStorage.removeItem(storageKey(testType));
    fallback.delete(testType);
  } catch {
    fallback.set(testType, raw);
  }
  listeners.forEach((listener) => listener());
}

// Selalu mengubah isi yang paling baru, supaya dua tab tidak saling menimpa.
export function updateAttempt(testType: TestTypeCode, change: (attempt: Attempt) => Attempt) {
  const latest = parseAttempt(load(testType));
  if (!latest) return;
  const next = change(latest);
  if (next !== latest) saveAttempt(testType, next);
}

/** undefined berarti belum dibaca (halaman masih dirender di server). */
export function useAttempt(testType: TestTypeCode): Attempt | null | undefined {
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, () => load(testType), () => undefined);
  return useMemo(() => (raw === undefined ? undefined : parseAttempt(raw)), [raw]);
}
