import { describe, expect, it } from "vitest";
import { pickBalanced, topicShares, tryoutOffer } from "./select";

type Item = { id: string; topicCode: string };

function bank(sizes: number[]): Item[] {
  return sizes.flatMap((size, topic) =>
    Array.from({ length: size }, (_, i) => ({ id: `${topic}-${i}`, topicCode: `T${topic}` })),
  );
}

function perTopic(items: Item[]) {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.topicCode, (counts.get(item.topicCode) ?? 0) + 1);
  return counts;
}

// Acak yang hasilnya bisa diulang.
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

describe("pickBalanced", () => {
  it("membagi rata 100 soal ke 12 topik tanpa soal ganda", () => {
    const picked = pickBalanced(bank(Array(12).fill(20)), 100, seeded(1));

    expect(picked).toHaveLength(100);
    expect(new Set(picked.map((item) => item.id)).size).toBe(100);
    expect([...perTopic(picked).values()].sort((a, b) => a - b)).toEqual([8, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9]);
  });

  it("mengisi kekurangan satu topik dari topik lain", () => {
    const picked = pickBalanced(bank([2, ...Array(11).fill(20)]), 100, seeded(2));

    expect(picked).toHaveLength(100);
    expect(perTopic(picked).get("T0")).toBe(2);
  });

  it("memakai semua soal bila jumlahnya kurang", () => {
    const picked = pickBalanced(bank([12, 5, 3]), 100, seeded(3));

    expect(picked).toHaveLength(20);
    expect(new Set(picked.map((item) => item.id)).size).toBe(20);
  });

  it("memberi daftar kosong bila tidak ada soal", () => {
    expect(pickBalanced([], 100, seeded(4))).toEqual([]);
  });

  it("tidak mengurutkan soal per topik", () => {
    const topics = pickBalanced(bank(Array(4).fill(10)), 40, seeded(5)).map((item) => item.topicCode);
    const changes = topics.filter((topic, i) => i > 0 && topic !== topics[i - 1]).length;

    expect(changes).toBeGreaterThan(10);
  });
});

describe("topicShares", () => {
  const share = (topicCode: string, min: number, max = min) => ({ topicCode, min, max });

  it("100 soal dari 12 topik penuh: tiap topik 8 atau 9", () => {
    const shares = topicShares(bank(Array(12).fill(20)), 100);

    expect(shares).toHaveLength(12);
    expect(shares[0]).toEqual(share("T0", 8, 9));
  });

  it("memakai semua soal bila jumlahnya kurang", () => {
    expect(topicShares(bank([2, 1, 1]), 100)).toEqual([share("T0", 2), share("T1", 1), share("T2", 1)]);
  });

  it("tidak memakai rentang bila terbagi pas", () => {
    expect(topicShares(bank([20, 20]), 10)).toEqual([share("T0", 5), share("T1", 5)]);
  });

  it("kekurangan satu topik dibagi ke topik lain", () => {
    expect(topicShares(bank([2, 20, 20]), 11)).toEqual([share("T0", 2), share("T1", 4, 5), share("T2", 4, 5)]);
  });

  it("memberi daftar kosong bila tidak ada soal", () => {
    expect(topicShares([], 100)).toEqual([]);
  });
});

describe("tryoutOffer", () => {
  const rules = { questionCount: 100 };
  const topic = (category: "core" | "supplementary", available: number) => ({ category, available });

  it("belum siap bila soal inti belum cukup", () => {
    const offer = tryoutOffer(rules, [topic("core", 2), topic("core", 1), topic("core", 1), topic("core", 0)]);

    expect(offer).toEqual({ questionCount: 4, topicCount: 3, ready: false });
  });

  it("siap bila soal inti tepat atau lebih dari aturan tes", () => {
    expect(tryoutOffer(rules, [topic("core", 80), topic("core", 80)])).toEqual({ questionCount: 100, topicCount: 2, ready: true });
    expect(tryoutOffer(rules, [topic("core", 60), topic("core", 40)]).ready).toBe(true);
  });

  it("tidak menghitung topik tambahan", () => {
    const offer = tryoutOffer(rules, [topic("core", 2), topic("supplementary", 130)]);

    expect(offer).toMatchObject({ questionCount: 2, topicCount: 1, ready: false });
  });
});
