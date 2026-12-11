"use client";

import { useSyncExternalStore } from "react";

import { secondsLeft, type Attempt } from "@/lib/tryout/attempt";

// Jam diperiksa berkala, dan sekali lagi saat tab kembali dibuka.
function subscribeClock(tick: () => void) {
  const timer = setInterval(tick, 500);
  document.addEventListener("visibilitychange", tick);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}

/** Dihitung dari jam berakhir, jadi tetap benar setelah laptop tidur atau halaman dimuat ulang. */
export function useSecondsLeft(attempt: Attempt) {
  return useSyncExternalStore(
    subscribeClock,
    () => secondsLeft(attempt, Date.now()),
    () => attempt.paper.durationSeconds,
  );
}
