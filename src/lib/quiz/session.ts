import type { AnswerResult } from "../practice/types";

// "correct" dan "wrong" hanya dipakai saat membaca pembahasan tryout.
// Ragu-ragu bukan status: ia penanda tambahan di atas "done" atau "idle".
export type CellState = "done" | "idle" | "correct" | "wrong";

// Keadaan satu soal selama latihan; hanya disimpan di browser.
export type Entry = { choice: string | null; doubt: boolean; result: AnswerResult | null };

export function cellState(entry: Entry): CellState {
  return entry.result ? "done" : "idle";
}

const scoreOf = (scores: number[], letter: string) => scores["ABCDE".indexOf(letter)] ?? 0;

/** Jawaban terbaik: kuncinya, atau untuk TKP opsi dengan skor tertinggi. */
function isBest({ choice, result }: Entry): boolean {
  if (!choice || !result) return false;
  return result.scores ? scoreOf(result.scores, choice) === Math.max(...result.scores) : choice === result.answerKey;
}

/** Poin satu soal: TKP menurut skor opsi yang dipilih, selain itu penuh bila benar. Yang belum diperiksa 0. */
export function pointsOf(entry: Entry, correctScore: number): number {
  const { choice, result } = entry;
  if (!choice || !result) return 0;
  if (result.scores) return scoreOf(result.scores, choice);
  return isBest(entry) ? correctScore : 0;
}

export function summarize(entries: Entry[], correctScore: number) {
  const correct = entries.filter(isBest).length;
  const score = entries.reduce((sum, entry) => sum + pointsOf(entry, correctScore), 0);
  return { correct, total: entries.length, score };
}

/** Hasil satu soal; yang belum diperiksa dihitung kosong walau sudah dipilih. */
export function outcomeOf(entry: Entry): "correct" | "wrong" | "empty" {
  if (!entry.result) return "empty";
  return isBest(entry) ? "correct" : "wrong";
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

/** Judul hasil latihan TKP: tidak ada jawaban salah, yang dihitung poinnya. */
export function pointsHeadline(score: number, max: number, checked: number, total: number): string {
  if (checked === 0) return "Belum ada soal yang diperiksa";
  if (score === max) return `Semua ${total} jawaban terbaik`;
  return `${score} dari ${max} poin${checked < total ? ", masih ada soal tersisa" : ""}`;
}
