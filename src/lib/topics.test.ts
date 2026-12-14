import { describe, expect, it } from "vitest";
import { getTopicInfo, splitTopics } from "./topics";

const topic = (code: string, category: "core" | "supplementary", available: number) => ({
  code,
  name: code,
  category,
  available,
});

describe("getTopicInfo", () => {
  it("memberi judul pendek untuk kode yang dikenal", () => {
    expect(getTopicInfo("P01", "nama panjang").title).toBe("Layanan TI");
  });

  it("tidak lagi mengenal kode topik lama", () => {
    expect(getTopicInfo("T01", "nama panjang").title).toBe("nama panjang");
  });

  it("memakai nama dari database untuk kode yang tidak dikenal", () => {
    const info = getTopicInfo("T99", "Topik baru");
    expect(info.title).toBe("Topik baru");
    expect(info.description).toBe("");
    expect(info.icon).toBeDefined();
  });

  it("punya keterangan untuk semua topik bawaan", () => {
    const codes = Array.from({ length: 6 }, (_, i) => `P0${i + 1}`);
    for (const code of codes) expect(getTopicInfo(code, "").title, code).not.toBe("");
  });
});

describe("splitTopics", () => {
  it("selalu menampilkan topik inti, topik tambahan hanya bila ada soalnya", () => {
    const { core, supplementary } = splitTopics([
      topic("T01", "core", 0),
      topic("T02", "core", 3),
      topic("P01", "supplementary", 0),
      topic("P02", "supplementary", 1),
    ]);
    expect(core.map((t) => t.code)).toEqual(["T01", "T02"]);
    expect(supplementary.map((t) => t.code)).toEqual(["P02"]);
  });
});
