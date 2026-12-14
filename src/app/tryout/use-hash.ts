"use client";

import { useSyncExternalStore } from "react";

import { RESULT_HASH } from "@/lib/tryout/screen";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Tombol Back dan Forward browser.
  window.addEventListener("popstate", listener);
  window.addEventListener("hashchange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
    window.removeEventListener("hashchange", listener);
  };
}

export function useHash() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
}

/** Pindah layar di halaman tryout. "push" menambah riwayat, jadi Back kembali ke layar sebelumnya. */
export function showHash(hash: string, mode: "push" | "replace" = "push") {
  const url = hash || window.location.pathname;
  // Hanya penanda sendiri yang dikirim; Next.js menambahkan keadaan router-nya.
  if (mode === "push") window.history.pushState({ fromTryout: true }, "", url);
  else window.history.replaceState({ fromTryout: window.history.state?.fromTryout }, "", url);
  listeners.forEach((listener) => listener());
}

/** Dari pembahasan ke hasil: mundur bila layar sebelumnya memang kita yang tambahkan. */
export function backToResult() {
  if (window.history.state?.fromTryout) window.history.back();
  else showHash(RESULT_HASH, "replace");
}
