"use client";

import { useMemo, useSyncExternalStore } from "react";

import { parseAttempt, type Attempt } from "@/lib/tryout/attempt";

const STORAGE_KEY = "latihan-cat:tryout";

// Dipakai bila browser menolak menyimpan (mis. penyimpanan penuh atau diblokir):
// tryout tetap jalan selama halaman terbuka.
let fallback: { raw: string | null } | null = null;
const listeners = new Set<() => void>();

function load(): string | null {
  if (fallback) return fallback.raw;
  try {
    return localStorage.getItem(STORAGE_KEY);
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

export function saveAttempt(attempt: Attempt | null) {
  const raw = attempt && JSON.stringify(attempt);
  try {
    if (raw) localStorage.setItem(STORAGE_KEY, raw);
    else localStorage.removeItem(STORAGE_KEY);
    fallback = null;
  } catch {
    fallback = { raw };
  }
  listeners.forEach((listener) => listener());
}

// Selalu mengubah isi yang paling baru, supaya dua tab tidak saling menimpa.
export function updateAttempt(change: (attempt: Attempt) => Attempt) {
  const latest = parseAttempt(load());
  if (!latest) return;
  const next = change(latest);
  if (next !== latest) saveAttempt(next);
}

/** undefined berarti belum dibaca (halaman masih dirender di server). */
export function useAttempt(): Attempt | null | undefined {
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, load, () => undefined);
  return useMemo(() => (raw === undefined ? undefined : parseAttempt(raw)), [raw]);
}
