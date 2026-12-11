import { describe, expect, it } from "vitest";
import { cellState, summarize, type Entry } from "./session";

const kosong: Entry = { choice: null, doubt: false, result: null };

function diperiksa(choice: string, answerKey: string): Entry {
  return { choice, doubt: false, result: { answerKey, explanation: null, source: null } };
}

describe("cellState", () => {
  it("belum diperiksa tetap kosong walau sudah ada pilihan", () => {
    expect(cellState(kosong)).toBe("idle");
    expect(cellState({ ...kosong, choice: "A" })).toBe("idle");
  });

  it("sudah diperiksa berarti selesai", () => {
    expect(cellState(diperiksa("A", "B"))).toBe("done");
  });

  it("ragu-ragu tidak mengubah status; ditandai terpisah", () => {
    expect(cellState({ ...diperiksa("A", "A"), doubt: true })).toBe("done");
    expect(cellState({ ...kosong, doubt: true })).toBe("idle");
  });
});

describe("summarize", () => {
  it("menghitung benar dan skor dari soal yang diperiksa", () => {
    const entries = [diperiksa("A", "A"), diperiksa("B", "C"), { ...kosong, choice: "D" }];
    expect(summarize(entries, 5)).toEqual({ correct: 1, total: 3, score: 5 });
  });

  it("nol untuk daftar kosong", () => {
    expect(summarize([], 5)).toEqual({ correct: 0, total: 0, score: 0 });
  });
});
