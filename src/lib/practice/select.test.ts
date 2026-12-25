import { describe, expect, it } from "vitest";
import { clampCount, countChoices, isChoice, isUuid, optionScores, parseCount, shuffle, toPublicQuestion } from "./select";

describe("isUuid dan isChoice", () => {
  it("menerima id dan huruf yang benar", () => {
    expect(isUuid("f668d5ae-3fda-4dd9-b449-6aed5b16816a")).toBe(true);
    expect(["A", "E"].every(isChoice)).toBe(true);
  });

  it.each(["", "q1", "f668d5ae-3fda-4dd9-b449-6aed5b16816a ", "1; drop table questions"])("menolak id %j", (value) => {
    expect(isUuid(value)).toBe(false);
  });

  it.each(["", "F", "a", "AB"])("menolak pilihan %j", (value) => {
    expect(isChoice(value)).toBe(false);
  });
});

describe("toPublicQuestion", () => {
  // Baris lengkap seperti dari database, termasuk yang tidak boleh sampai ke peserta.
  const row = {
    id: "q1",
    body: "Apa kepanjangan dari SLA?",
    image_url: null,
    options: [{ text: "Satu" }, { text: "Dua", image_url: "https://contoh.test/dua.png" }, { text: "Tiga" }, { text: "Empat" }, { text: "Lima" }],
    answer_key: "B",
    explanation: "Karena begitu.",
  };

  it("memberi huruf A sampai E pada opsi", () => {
    expect(toPublicQuestion(row).options.map((option) => option.letter)).toEqual(["A", "B", "C", "D", "E"]);
    expect(toPublicQuestion(row).options[1]).toEqual({ letter: "B", text: "Dua", imageUrl: "https://contoh.test/dua.png" });
    expect(toPublicQuestion(row).options[0].imageUrl).toBeNull();
  });

  it("tidak membawa kunci jawaban maupun pembahasan", () => {
    expect(Object.keys(toPublicQuestion(row)).sort()).toEqual(["body", "id", "imageUrl", "options"]);
    expect(JSON.stringify(toPublicQuestion(row))).not.toContain("Karena begitu.");
  });
});

describe("countChoices", () => {
  it.each([
    [35, [10, 20, 35]],
    [20, [10, 20]],
    [8, [8]],
    [0, []],
  ])("%i soal tersedia", (available, expected) => {
    expect(countChoices(available)).toEqual(expected);
  });
});

describe("parseCount", () => {
  it("memakai angka yang sah", () => {
    expect(parseCount("10", 35)).toBe(10);
  });

  it("dibatasi sebanyak soal yang ada", () => {
    expect(parseCount("999", 35)).toBe(35);
  });

  it.each([undefined, "", "abc", "0", "-5", "2.5"])("menolak %j", (value) => {
    expect(parseCount(value, 35)).toBeNull();
  });

  it("menolak bila tidak ada soal", () => {
    expect(parseCount("10", 0)).toBeNull();
  });
});

describe("shuffle", () => {
  it("mengubah urutan tanpa mengubah isi dan daftar asal", () => {
    const original = [1, 2, 3, 4, 5];
    const result = shuffle(original, () => 0);
    expect(original).toEqual([1, 2, 3, 4, 5]);
    expect(result).not.toEqual(original);
    expect([...result].sort()).toEqual(original);
  });
});

describe("clampCount", () => {
  it.each([
    [15, 15],
    [0, 1],
    [-3, 1],
    [999, 24],
    [7.6, 7],
    [Number.NaN, 1],
  ])("%d menjadi %i soal", (value, expected) => {
    expect(clampCount(value, 24)).toBe(expected);
  });
});

describe("skor per opsi (TKP)", () => {
  const options = [3, 1, 4, 5, 2].map((score, i) => ({ text: String(i), score }));

  it("tidak ikut ke soal yang dikirim ke peserta", () => {
    const question = toPublicQuestion({ id: "x", body: "?", image_url: null, options });
    expect(JSON.stringify(question)).not.toContain("score");
  });

  it("dibaca hanya bila semua opsi punya skor", () => {
    expect(optionScores(options)).toEqual([3, 1, 4, 5, 2]);
    expect(optionScores([{ text: "a" }, { text: "b" }])).toBeNull();
    expect(optionScores([{ text: "a", score: 5 }, { text: "b" }])).toBeNull();
    expect(optionScores(null)).toBeNull();
  });
});
