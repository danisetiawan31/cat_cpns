import type { AnswerResult } from "../practice/types";

// "correct" dan "wrong" hanya dipakai saat membaca pembahasan tryout.
// Ragu-ragu bukan status: ia penanda tambahan di atas "done" atau "idle".
export type CellState = "done" | "idle" | "correct" | "wrong";

// Keadaan satu soal selama latihan; hanya disimpan di browser.
export type Entry = { choice: string | null; doubt: boolean; result: AnswerResult | null };

export function cellState(entry: Entry): CellState {
  return entry.result ? "done" : "idle";
}

export function summarize(entries: Entry[], correctScore: number) {
  const correct = entries.filter((entry) => entry.result && entry.choice === entry.result.answerKey).length;
  return { correct, total: entries.length, score: correct * correctScore };
}

/** Hasil satu soal; yang belum diperiksa dihitung kosong walau sudah dipilih. */
export function outcomeOf({ choice, result }: Entry): "correct" | "wrong" | "empty" {
  if (!result) return "empty";
  return choice === result.answerKey ? "correct" : "wrong";
}

/** Nomor soal (mulai dari 0) yang perlu diulang: yang salah dulu, lalu yang belum diperiksa. */
export function reviewOrder(entries: Entry[]): number[] {
  const indices = (outcome: "wrong" | "empty") =>
    entries.flatMap((entry, index) => (outcomeOf(entry) === outcome ? [index] : []));
  return [...indices("wrong"), ...indices("empty")];
}

/** Berapa soal ragu-ragu yang sudah diperiksa, dan berapa di antaranya benar. */
export function doubtCounts(entries: Entry[]) {
  const doubted = entries.filter((entry) => entry.doubt && entry.result);
  return { total: doubted.length, correct: doubted.filter((entry) => outcomeOf(entry) === "correct").length };
}

export function practiceHeadline(correct: number, checked: number, total: number): string {
  if (checked === 0) return "Belum ada soal yang diperiksa";
  if (correct === total) return `Semua ${total} soal benar`;
  const score = `${correct} dari ${total} benar`;
  if (correct / total >= 0.7) return `${score}, tinggal sedikit lagi`;
  return `${score}, ${checked < total ? "masih ada soal tersisa" : "ulangi yang salah"}`;
}
