"use client";

import { useEffect, useEffectEvent } from "react";

import { readShortcut } from "@/lib/quiz/keys";

type Shortcut = NonNullable<ReturnType<typeof readShortcut>>;

// Pintasan keyboard layar soal: huruf memilih, Enter tombol utama, panah pindah soal.
export function useQuizKeys(letters: string[], onShortcut: (shortcut: Shortcut) => void, enabled = true) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!enabled || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    // Garis pembatas panel memakai panah sendiri; saat dialog terbuka, soal ada di belakangnya.
    if (event.target.closest('[role="separator"], [role="dialog"], textarea')) return;
    // Enter di tombol atau tautan menjalankan tombol itu sendiri.
    if (event.key === "Enter" && event.target.closest("button, a")) return;

    const shortcut = readShortcut(event.key, letters);
    if (!shortcut) return;

    // Tanpa ini, panah juga menggeser pilihan jawaban yang sedang terfokus.
    event.preventDefault();
    event.stopPropagation();

    // Lepas fokus supaya Enter berikutnya tidak menekan tombol yang terakhir diklik.
    if (shortcut.type !== "primary" && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onShortcut(shortcut);
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener, true);
    return () => window.removeEventListener("keydown", listener, true);
  }, []);
}
