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
