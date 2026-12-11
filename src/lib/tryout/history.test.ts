import { describe, expect, it } from "vitest";
import { addScore, parseHistory, scoreChange } from "./history";

const record = (endsAt: number, score = 5) => ({ endsAt, finishedAt: endsAt - 1, score, maxScore: 20 });

describe("addScore", () => {
  it("menaruh yang terbaru di depan dan menyimpan paling banyak lima", () => {
    let history = parseHistory(null);
    for (const endsAt of [1, 2, 3, 4, 5, 6]) history = addScore(history, record(endsAt));

    expect(history.map((item) => item.endsAt)).toEqual([6, 5, 4, 3, 2]);
  });

  it("tryout yang sama tidak dicatat dua kali", () => {
    const history = addScore([record(1)], record(1));

    expect(history).toEqual([record(1)]);
  });

  it("mengembalikan daftar yang sama bila tidak ada yang berubah", () => {
    const history = [record(2), record(1)];

    expect(addScore(history, record(1))).toBe(history);
  });
});

describe("scoreChange", () => {
  it("membandingkan dengan tryout tepat sebelumnya", () => {
    const history = [record(3, 15), record(2, 5), record(1, 20)];

    expect(scoreChange(history, record(3, 15))).toBe(10);
  });

  it("tetap jalan sebelum tryout ini tercatat", () => {
    expect(scoreChange([record(1, 20)], record(2, 15))).toBe(-5);
  });

  it("tidak ada pembanding bila ini yang pertama", () => {
    expect(scoreChange([record(1)], record(1))).toBeNull();
  });

  it("tidak membandingkan tryout yang nilai maksimalnya beda", () => {
    expect(scoreChange([{ ...record(1), maxScore: 500 }], record(2))).toBeNull();
  });
});

describe("parseHistory", () => {
  it("membaca kembali isi yang disimpan", () => {
    expect(parseHistory(JSON.stringify([record(1)]))).toEqual([record(1)]);
  });

  it.each([
    ["kosong", null],
    ["bukan JSON", "abc"],
    ["bukan daftar", "{}"],
  ])("mengabaikan isi %s", (_label, raw) => {
    expect(parseHistory(raw)).toEqual([]);
  });

  it("membuang baris yang rusak", () => {
    expect(parseHistory(JSON.stringify([record(1), { endsAt: "x" }, null]))).toEqual([record(1)]);
  });
});
