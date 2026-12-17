import { describe, expect, it } from "vitest";
import { cellState, doubtCounts, outcomeOf, practiceHeadline, reviewOrder, summarize, type Entry } from "./session";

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

describe("outcomeOf", () => {
  it("benar, salah, atau belum diperiksa", () => {
    expect(outcomeOf(diperiksa("A", "A"))).toBe("correct");
    expect(outcomeOf(diperiksa("A", "B"))).toBe("wrong");
    expect(outcomeOf(kosong)).toBe("empty");
    expect(outcomeOf({ ...kosong, choice: "A" })).toBe("empty");
  });
});

describe("reviewOrder", () => {
  it("yang salah dulu, lalu yang belum diperiksa; yang benar tidak ikut", () => {
    const entries = [kosong, diperiksa("A", "A"), diperiksa("A", "B"), kosong, diperiksa("C", "D")];
    expect(reviewOrder(entries)).toEqual([2, 4, 0, 3]);
  });
});

describe("doubtCounts", () => {
  it("hanya menghitung ragu-ragu yang sudah diperiksa", () => {
    const entries = [
      { ...diperiksa("A", "A"), doubt: true },
      { ...diperiksa("A", "B"), doubt: true },
      { ...kosong, doubt: true },
      diperiksa("A", "A"),
    ];
    expect(doubtCounts(entries)).toEqual({ total: 2, correct: 1 });
  });
});

describe("practiceHeadline", () => {
  it.each([
    [10, 10, 10, "Semua 10 soal benar"],
    [7, 9, 10, "7 dari 10 benar, tinggal sedikit lagi"],
    [3, 10, 10, "3 dari 10 benar, ulangi yang salah"],
    [2, 2, 10, "2 dari 10 benar, masih ada soal tersisa"],
    [0, 0, 10, "Belum ada soal yang diperiksa"],
  ])("%i benar, %i diperiksa dari %i", (correct, checked, total, expected) => {
    expect(practiceHeadline(correct, checked, total)).toBe(expected);
  });
});
