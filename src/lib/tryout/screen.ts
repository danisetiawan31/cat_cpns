import type { Attempt } from "./attempt";

export type Screen = "intro" | "session" | "result" | "review";

// Hasil dan pembahasan punya alamat sendiri, supaya tombol Back browser bekerja
// dan membuka halaman tryout lagi tidak langsung menampilkan hasil lama.
export const RESULT_HASH = "#hasil";
export const REVIEW_HASH = "#pembahasan";

export function tryoutScreen(attempt: Attempt | null, hash: string): Screen {
  if (!attempt) return "intro";
  if (attempt.finishedAt === null) return "session";
  // Belum dinilai: tampilkan hasil supaya nilainya dihitung.
  if (!attempt.results) return "result";
  if (hash === REVIEW_HASH) return "review";
  return hash === RESULT_HASH ? "result" : "intro";
}

/** Tryout yang belum ditutup: masih berjalan, atau waktunya habis dan tinggal dilihat nilainya. */
export function unfinished(attempt: Attempt | null, secondsLeft: number): "running" | "expired" | null {
  if (!attempt || attempt.finishedAt !== null) return null;
  return secondsLeft > 0 ? "running" : "expired";
}
