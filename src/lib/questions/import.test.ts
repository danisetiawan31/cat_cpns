import { expect, test } from "vitest";
import { attachImageUrls, duplicateKey, parseImport } from "./import";

const context = {
  topics: new Map<string, "skb" | "skd">([["T01", "skb"], ["W01", "skd"], ["K01", "skd"]]),
  closedTopics: new Set(["K01"]),
  sourceCodes: new Set(["S4"]),
  existing: new Set([duplicateKey("Sudah ada?", null, [{ text: "a" }, { text: "b" }, { text: "c" }, { text: "d" }])]),
  imageBase: "https://x.test/storage/v1/object/public/question-images/",
  imageFiles: new Map<string, string>(),
};
const IMG = "https://x.test/storage/v1/object/public/question-images/";
const soal = (patch: object = {}) => ({
  topic_code: "T01",
  body: "Apa itu SLA?",
  options: ["a", "b", "c", "d"],
  answer_key: "A",
  ...patch,
});
// Alamat yang akan dipakai tiap berkas setelah diunggah.
const addresses = (files: string[]) => new Map(files.map((name) => [name, `${IMG}${name}`]));
const run = (data: unknown, files: string[] = []) =>
  parseImport(JSON.stringify(data), { ...context, imageFiles: addresses(files) });

test("soal minimal diterima dengan nilai bawaan", () => {
  expect(run([soal()]).rows[0].question).toEqual({
    test_type_code: "skb",
    topic_code: "T01",
    body: "Apa itu SLA?",
    image_url: null,
    answer_key: "A",
    options: [{ text: "a" }, { text: "b" }, { text: "c" }, { text: "d" }],
    explanation: null,
    source_code: null,
    source_detail: null,
  });
});

test("kolom difficulty di file lama diabaikan", () => {
  expect(run([soal({ difficulty: "sulit" })]).rows[0].question).not.toHaveProperty("difficulty");
});

test("soal SKD harus 5 opsi, soal SKB boleh 4", () => {
  const four = ["a", "b", "c", "d"];
  expect(run([soal({ topic_code: "W01", options: four })]).rows[0]).toMatchObject({
    question: null,
    reason: "Soal SKD harus 5 opsi (A–E)",
  });
  expect(run([soal({ topic_code: "W01", options: [...four, "e"] })]).rows[0].question).not.toBeNull();
  expect(run([soal({ options: four })]).rows[0].question).not.toBeNull();
});

test("jenis tes mengikuti topiknya", () => {
  expect(run([soal({ topic_code: "w01", options: ["a", "b", "c", "d", "e"] })]).rows[0].question).toMatchObject({ topic_code: "W01", test_type_code: "skd" });
});

test("hal kecil dibereskan otomatis", () => {
  const question = run([
    soal({
      body: "  Apa?  ",
      answer_key: " b) ",
      options: [{ text: " a " }, "b", "c", "d", "e"],
      explanation: "  ",
    }),
  ]).rows[0].question;
  expect(question).toMatchObject({ body: "Apa?", answer_key: "B", explanation: null });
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

test("teks sama tetapi opsi atau gambarnya berbeda bukan soal kembar", () => {
  const rows = run(
    [
      soal({ body: "Sudah ada?", options: ["a", "b", "c", "x"] }),
      soal({ body: "Sudah ada?", image: "1.svg" }),
      soal({ body: "Sudah ada?", image: "2.svg" }),
      soal({ body: "Sudah ada?", options: [{ image: "1.svg" }, "b", "c", "d"] }),
      soal({ body: "Sudah ada?", options: [{ image: "2.svg" }, "b", "c", "d"] }),
    ],
    ["1.svg", "2.svg"],
  ).rows;
  expect(rows.map((r) => r.reason)).toEqual([null, null, null, null, null]);
});

test("file bergambar yang sudah tersimpan dikenali saat diimpor ulang", () => {
  const files = addresses(["q.svg", "a.svg"]);
  const data = JSON.stringify([soal({ image: "q.svg", options: [{ image: "a.svg" }, "b", "c", "d"] })]);
  // Saat disimpan, nama berkas sudah diganti alamat; kuncinya harus sama dengan saat pratinjau.
  const saved = parseImport(attachImageUrls(data, files), context).rows[0].question!;
  const stored = new Set([duplicateKey(saved.body, saved.image_url, saved.options)]);
  expect(parseImport(data, { ...context, existing: stored, imageFiles: files }).rows[0].reason).toBe("Soal ini sudah ada");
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

const tkp = soal({ topic_code: "k01", answer_key: undefined, option_scores: [5, 4, 3, 2, 1], options: ["a", "b", "c", "d", "e"] });

test("topik bernilai per opsi ditolak, walau tanpa kunci", () => {
  expect(run([tkp]).rows[0]).toMatchObject({
    question: null,
    reason: "Topik K01 belum bisa diisi: nilai per opsi menyusul",
  });
});

test("soal yang ditolak itu tidak menghalangi soal lain", () => {
  // Soal SKD wajib 5 opsi.
  const twk = soal({ topic_code: "W01", options: ["a", "b", "c", "d", "e"] });
  expect(run([tkp, twk]).rows.map((r) => r.question !== null)).toEqual([false, true]);
});

test("gambar soal diterima bila dari penyimpanan proyek", () => {
  expect(run([soal({ image_url: ` ${IMG}a.png ` })]).rows[0].question).toMatchObject({ image_url: `${IMG}a.png` });
  expect(run([soal({ image_url: "  " })]).rows[0].question).toMatchObject({ image_url: null });
});

test("gambar dari alamat lain atau bukan teks ditolak", () => {
  expect(run([soal({ image_url: "https://lain.test/a.png" })]).rows[0].reason).toBe("Alamat gambar harus dari penyimpanan gambar soal");
  expect(run([soal({ image_url: 5 })]).rows[0].reason).toBe("Alamat gambar harus dari penyimpanan gambar soal");
});

test("opsi boleh hanya gambar; teks dan gambar sama-sama kosong ditolak", () => {
  const onlyImage = (name: string) => ({ image_url: `${IMG}${name}.svg` });
  const question = run([soal({ options: [onlyImage("a"), onlyImage("b"), { text: "c" }, { text: "d", ...onlyImage("d") }] })]).rows[0].question;
  expect(question?.options).toEqual([
    { text: "", image_url: `${IMG}a.svg` },
    { text: "", image_url: `${IMG}b.svg` },
    { text: "c" },
    { text: "d", image_url: `${IMG}d.svg` },
  ]);
  expect(run([soal({ options: [{ text: "", image_url: " " }, "b", "c", "d"] })]).rows[0].reason).toBe("Ada opsi yang kosong");
});

test("gambar opsi dari alamat lain ditolak", () => {
  expect(run([soal({ options: [{ text: "a", image_url: "https://lain.test/a.png" }, "b", "c", "d"] })]).rows[0].reason).toBe(
    "Alamat gambar harus dari penyimpanan gambar soal",
  );
});

test("gambar boleh ditulis sebagai nama berkas yang dipilih; soal dicatat memakai gambar apa saja", () => {
  const row = run(
    [soal({ image: "soal.png", options: [{ image: "a.svg" }, { text: "b", image: "b.svg" }, "c", "d"] })],
    ["soal.png", "a.svg", "b.svg"],
  ).rows[0];
  expect(row.reason).toBeNull();
  expect(row.images).toEqual(["soal.png", "a.svg", "b.svg"]);
});

test("nama berkas yang tidak dipilih menolak soalnya, soal lain tetap masuk", () => {
  const rows = run([soal({ image: "hilang.png" }), soal({ body: "Lain?" })], ["lain.png"]).rows;
  expect(rows[0].reason).toBe('Gambar "hilang.png" tidak ada di berkas yang dipilih');
  expect(rows[1].question).not.toBeNull();
  expect(run([soal({ options: [{ image: "x.svg" }, "b", "c", "d"] })]).rows[0].reason).toBe('Gambar "x.svg" tidak ada di berkas yang dipilih');
});

test("nama gambar yang bukan teks ditolak; soal tanpa gambar tidak punya daftar gambar", () => {
  expect(run([soal({ image: 5 })], ["5"]).rows[0].reason).toBe("Nama gambar harus berupa teks");
  expect(run([soal()]).rows[0].images).toEqual([]);
});

test("attachImageUrls mengganti nama berkas dengan alamat, termasuk di opsi", () => {
  const text = JSON.stringify({ questions: [soal({ image: "q.png", options: [{ image: "a.svg" }, { text: "b" }, "c", "d"] }), "bukan soal"] });
  const out = JSON.parse(attachImageUrls(text, new Map([["q.png", `${IMG}1.png`], ["a.svg", `${IMG}2.svg`]])));
  expect(out.questions[0].image_url).toBe(`${IMG}1.png`);
  expect(out.questions[0]).not.toHaveProperty("image");
  expect(out.questions[0].options[0]).toEqual({ image_url: `${IMG}2.svg` });
  expect(out.questions[1]).toBe("bukan soal");
});

test("attachImageUrls membiarkan nama yang tidak punya alamat dan teks yang bukan JSON", () => {
  const text = JSON.stringify([soal({ image: "x.png" })]);
  expect(JSON.parse(attachImageUrls(text, new Map()))[0].image).toBe("x.png");
  expect(attachImageUrls("bukan json", new Map())).toBe("bukan json");
  expect(JSON.parse(attachImageUrls("```json\n" + text + "\n```", new Map([["x.png", `${IMG}x.png`]])))[0].image_url).toBe(`${IMG}x.png`);
});

// Di JSON, `\frac` dengan satu garis miring terbaca sebagai karakter kendali + "rac".
const raw = (body: string, patch = "") =>
  parseImport(`[{"topic_code":"T01","body":"${body}","options":["a","b","c","d"],"answer_key":"A"${patch}}]`, context).rows[0];

test("rumus dengan garis miring tunggal dilewati beserta tempatnya", () => {
  expect(raw(String.raw`Nilai $\frac{3}{4}$`).reason).toBe(
    "Rumus rusak di pertanyaan: garis miring LaTeX harus ditulis ganda, misalnya \\\\frac",
  );
  expect(raw(String.raw`Nilai $\beta$`).question).toBeNull();
  expect(raw(String.raw`Nilai $2 \times 3$`).question).toBeNull();
  expect(raw(String.raw`Nilai $\times$`).question).toBeNull();
  expect(raw(String.raw`Nilai $a \rho$`).question).toBeNull();
  expect(raw("x", String.raw`,"explanation":"$$\frac{1}{2}$$"`).reason).toContain("di pembahasan");
  expect(
    parseImport(String.raw`[{"topic_code":"T01","body":"x","options":["a","$\frac{1}{2}$","c","d"],"answer_key":"A"}]`, context)
      .rows[0].reason,
  ).toContain("di opsi B");
});

test("garis miring ganda, tab di luar rumus, dan baris baru Windows tetap diterima", () => {
  expect(raw(String.raw`Nilai $\\frac{3}{4} \\times 2$`).question).not.toBeNull();
  expect(raw(String.raw`Tahun\tJumlah\r\n2024\t5`).question).not.toBeNull();
  expect(raw(String.raw`Harga $5 dan\t$10`).question).not.toBeNull();
});
