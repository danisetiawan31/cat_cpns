import { expect, test } from "vitest";
import { parseImport } from "./import";

const context = {
  topics: new Map<string, "skb" | "skd">([["T01", "skb"], ["W01", "skd"]]),
  sourceCodes: new Set(["S4"]),
  existingBodies: new Set(["Sudah ada?"]),
};
const soal = (patch: object = {}) => ({
  topic_code: "T01",
  body: "Apa itu SLA?",
  options: ["a", "b", "c", "d"],
  answer_key: "A",
  ...patch,
});
const run = (data: unknown) => parseImport(JSON.stringify(data), context);

test("soal minimal diterima dengan nilai bawaan", () => {
  expect(run([soal()]).rows[0].question).toEqual({
    test_type_code: "skb",
    topic_code: "T01",
    body: "Apa itu SLA?",
    answer_key: "A",
    difficulty: "medium",
    options: [{ text: "a" }, { text: "b" }, { text: "c" }, { text: "d" }],
    explanation: null,
    source_code: null,
    source_detail: null,
  });
});

test("jenis tes mengikuti topiknya", () => {
  expect(run([soal({ topic_code: "w01" })]).rows[0].question).toMatchObject({ topic_code: "W01", test_type_code: "skd" });
});

test("hal kecil dibereskan otomatis", () => {
  const question = run([
    soal({
      body: "  Apa?  ",
      answer_key: " b) ",
      difficulty: "sulit",
      options: [{ text: " a " }, "b", "c", "d", "e"],
      explanation: "  ",
    }),
  ]).rows[0].question;
  expect(question).toMatchObject({ body: "Apa?", answer_key: "B", difficulty: "hard", explanation: null });
  expect(question?.options[0]).toEqual({ text: "a" });
});

test.each([
  [{ body: "   " }, "Pertanyaannya kosong"],
  [{ options: ["a", "b", "c"] }, "Opsi harus 4 atau 5"],
  [{ options: ["a", "", "c", "d"] }, "Ada opsi yang kosong"],
  [{ answer_key: "E" }, "Kuncinya E, padahal opsinya hanya A–D"],
  [{ answer_key: undefined }, "Kunci jawaban tidak diisi"],
  [{ topic_code: "T99" }, "Topik T99 tidak ada"],
])("soal rusak %j dilewati", (patch, reason) => {
  expect(run([soal(patch)]).rows[0]).toMatchObject({ question: null, reason });
});

test("satu soal rusak tidak menggagalkan yang lain", () => {
  expect(run([soal({ body: "" }), soal()]).rows.map((r) => r.question !== null)).toEqual([false, true]);
});

test("sumber tak dikenal dikosongkan dengan catatan", () => {
  const row = run([soal({ source_code: "S99" })]).rows[0];
  expect(row.question?.source_code).toBeNull();
  expect(row.note).toBe("Sumber S99 tidak dikenal, dikosongkan");
});

test("soal kembar dilewati, baik yang sudah ada maupun dua kali di file", () => {
  const rows = run([soal({ body: "Sudah ada?" }), soal(), soal()]).rows;
  expect(rows.map((r) => r.reason)).toEqual(["Soal ini sudah ada", null, "Soal ini sudah ada"]);
});

test.each([
  ["```json\n" + JSON.stringify([soal()]) + "\n```"],
  [JSON.stringify({ questions: [soal()] })],
])("menerima keluaran AI apa adanya", (text) => {
  expect(parseImport(text, context).rows).toHaveLength(1);
});

test.each([
  ["bukan json", "File bukan JSON yang benar"],
  ["[]", "Tidak ada soal di file ini"],
  ['{"a":1}', "Tidak ada soal di file ini"],
])("%s memberi pesan", (text, error) => {
  expect(parseImport(text, context)).toEqual({ error, rows: [] });
});
