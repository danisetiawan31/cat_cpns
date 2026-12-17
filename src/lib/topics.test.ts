import { describe, expect, it } from "vitest";
import { getTopicInfo, groupBySection, groupByTestType, splitTopics, topicToneIndex } from "./topics";

const topic = (code: string, category: "core" | "supplementary", available: number) => ({
  code,
  name: code,
  category,
  available,
  sectionCode: null,
});

describe("groupByTestType", () => {
  const row = (code: string, test_type_code: string) => ({ code, test_type_code });

  it("mengelompokkan SKD lebih dulu dan membuang kelompok kosong", () => {
    const groups = groupByTestType([row("P01", "skb"), row("W01", "skd"), row("P02", "skb")]);
    expect(groups.map((group) => [group.label, group.topics.map((topic) => topic.code)])).toEqual([
      ["SKD", ["W01"]],
      ["SKB", ["P01", "P02"]],
    ]);
    expect(groupByTestType([row("P01", "skb")]).map((group) => group.label)).toEqual(["SKB"]);
  });
});

describe("groupBySection", () => {
  const section = (code: string) => ({ code, name: code, questionCount: 1, passingScore: 1, scoring: "key" as const });
  const item = (code: string, sectionCode: string) => ({ ...topic(code, "core", 0), sectionCode });

  it("mengikuti urutan subtes, bukan abjad kode", () => {
    const groups = groupBySection(
      [item("I01", "TIU"), item("K01", "TKP"), item("W01", "TWK")],
      [section("TWK"), section("TIU"), section("TKP")],
    );
    expect(groups.map((group) => group.topics.map((t) => t.code))).toEqual([["W01"], ["I01"], ["K01"]]);
  });

  it("membuang subtes tanpa topik", () => {
    const groups = groupBySection([item("W01", "TWK")], [section("TWK"), section("TIU")]);
    expect(groups.map((group) => group.section.code)).toEqual(["TWK"]);
  });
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

describe("topik SKD", () => {
  const codes = [
    ...Array.from({ length: 8 }, (_, i) => `W0${i + 1}`),
    ...Array.from({ length: 10 }, (_, i) => `I${String(i + 1).padStart(2, "0")}`),
    ...Array.from({ length: 6 }, (_, i) => `K0${i + 1}`),
  ];

  it("punya judul dan keterangan untuk semua topik", () => {
    for (const code of codes) {
      const info = getTopicInfo(code, "nama dari database");
      expect(info.title, code).not.toBe("nama dari database");
      expect(info.description, code).not.toBe("");
    }
  });

  it("memakai judul yang berbeda-beda", () => {
    expect(new Set(codes.map((code) => getTopicInfo(code, "").title)).size).toBe(codes.length);
  });
});

describe("latihan satu subtes", () => {
  it("punya judul dan keterangan sendiri untuk tiap subtes", () => {
    expect(getTopicInfo("TIU", "Intelegensia Umum").title).toBe("Semua TIU");
    expect(getTopicInfo("TWK", "x").title).toBe("Semua TWK");
    expect(getTopicInfo("TKP", "x").description).not.toBe("");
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

describe("topicToneIndex", () => {
  it("topik SKB berwarna menurut urutannya", () => {
    expect([topicToneIndex("P01"), topicToneIndex("P03"), topicToneIndex("P06")]).toEqual([0, 2, 5]);
  });

  it("topik SKD sewarna dalam satu subtes: TWK biru, TIU ungu, TKP jingga", () => {
    expect(new Set(["W01", "W05", "W08"].map(topicToneIndex))).toEqual(new Set([0]));
    expect(new Set(["I01", "I07", "I10"].map(topicToneIndex))).toEqual(new Set([1]));
    expect(new Set(["K01", "K06"].map(topicToneIndex))).toEqual(new Set([3]));
  });

  it("latihan satu subtes memakai warna subtesnya", () => {
    expect([topicToneIndex("TWK"), topicToneIndex("TIU"), topicToneIndex("TKP")]).toEqual([0, 1, 3]);
  });

  it("kode yang tidak dikenal memakai warna pertama", () => {
    expect([topicToneIndex(""), topicToneIndex("X"), topicToneIndex("Pxx")]).toEqual([0, 0, 0]);
  });
});
