import { describe, expect, it } from "vitest";
import { cellState, doubtCounts, outcomeOf, pointsHeadline, pointsOf, practiceHeadline, reviewOrder, summarize, type Entry } from "./session";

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

// Soal TKP: A bernilai 3, B 1, C 4, D 5, E 2.
function tkp(choice: string): Entry {
  return { choice, doubt: false, result: { answerKey: "D", explanation: null, source: null, scores: [3, 1, 4, 5, 2] } };
}

describe("penilaian per opsi (TKP)", () => {
  it("poin mengikuti skor opsi yang dipilih; yang belum diperiksa 0", () => {
    expect([tkp("A"), tkp("B"), tkp("D")].map((entry) => pointsOf(entry, 5))).toEqual([3, 1, 5]);
    expect(pointsOf({ ...kosong, choice: "D" }, 5)).toBe(0);
    expect(pointsOf(diperiksa("A", "A"), 5)).toBe(5);
    expect(pointsOf(diperiksa("A", "B"), 5)).toBe(0);
  });

  it("nilai menjumlahkan poin; 'benar' hanya jawaban berskor tertinggi", () => {
    expect(summarize([tkp("A"), tkp("D"), kosong], 5)).toEqual({ correct: 1, total: 3, score: 8 });
  });

  it("opsi lain yang juga berskor tertinggi dihitung terbaik", () => {
    const seri: Entry = { choice: "B", doubt: false, result: { answerKey: "A", explanation: null, source: null, scores: [5, 5, 3, 2, 1] } };
    expect(outcomeOf(seri)).toBe("correct");
  });

  it.each([
    [25, 25, 5, 5, "Semua 5 jawaban terbaik"],
    [18, 25, 5, 5, "18 dari 25 poin"],
    [7, 25, 2, 5, "7 dari 25 poin, masih ada soal tersisa"],
    [0, 25, 0, 5, "Belum ada soal yang diperiksa"],
  ])("%i dari %i poin, %i diperiksa", (score, max, checked, total, expected) => {
    expect(pointsHeadline(score, max, checked, total)).toBe(expected);
  });
});
