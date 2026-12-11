import { describe, expect, it } from "vitest";
import { pickBalanced, tryoutDuration } from "./select";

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

describe("tryoutDuration", () => {
  const full = { questionCount: 100, durationMinutes: 90 };

  it.each([
    [100, 5400],
    [20, 1080],
    [5, 300], // 4,5 menit dibulatkan ke atas
    [120, 5400],
  ])("%i soal mendapat %i detik", (count, seconds) => {
    expect(tryoutDuration(count, full)).toBe(seconds);
  });
});
