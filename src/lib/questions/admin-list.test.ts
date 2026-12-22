import { expect, test } from "vitest";
import { imageCount, topicGroup } from "./admin-list";

test("kelompok topik menentukan warna dan label", () => {
  expect(topicGroup({ test_type_code: "skd", section_code: "TIU" })).toEqual({ tone: "tiu", label: "TIU" });
  expect(topicGroup({ test_type_code: "skd", section_code: "TWK" })).toEqual({ tone: "twk", label: "TWK" });
  expect(topicGroup({ test_type_code: "skb", section_code: null })).toEqual({ tone: "skb", label: "SKB" });
});

test("gambar soal dan opsi dihitung", () => {
  expect(imageCount(null, [{ text: "a" }])).toBe(0);
  expect(imageCount("u", [{ text: "", image_url: "a" }, { text: "b" }])).toBe(2);
});
