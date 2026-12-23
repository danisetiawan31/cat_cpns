// Memeriksa soal dari file impor maupun form. Sengaja longgar: soal hanya
// ditolak bila tidak bisa dikerjakan; hal kecil dibereskan otomatis.

import type { TestTypeCode } from "@/lib/config";

export type AnswerKey = "A" | "B" | "C" | "D" | "E";

/** Opsi bergambar: teks boleh kosong bila ada gambar. */
export type OptionInput = { text: string; image_url?: string };

export type QuestionInput = {
  topic_code: string;
  body: string;
  image_url: string | null;
  options: OptionInput[];
  answer_key: AnswerKey;
  explanation: string | null;
  source_code: string | null;
  source_detail: string | null;
};

/** Soal yang lolos pemeriksaan; jenis tesnya diambil dari topik. */
export type CheckedQuestion = QuestionInput & { test_type_code: TestTypeCode };

export type ImportContext = {
  /** Kode topik beserta jenis tesnya. */
  topics: Map<string, TestTypeCode>;
  /** Topik yang subtesnya dinilai per opsi (TKP); soalnya belum bisa diisi. */
  closedTopics: Set<string>;
  sourceCodes: Set<string>;
  /** `duplicateKey` tiap soal yang sudah ada. */
  existing: Set<string>;
  /** Awalan alamat gambar yang sah: bucket gambar soal di proyek ini. */
  imageBase: string;
  /**
   * Berkas gambar yang dipilih di halaman impor (nama → alamatnya setelah diunggah), untuk soal yang
   * menulis gambarnya sebagai `image`. Saat menyimpan kosong: nama harus sudah diganti alamat (attachImageUrls).
   */
  imageFiles: ReadonlyMap<string, string>;
};

export type Checked =
  | { question: CheckedQuestion; key: string; note: string | null; images: string[] }
  | { question: null; reason: string };

export type ImportRow = {
  number: number;
  preview: string;
  question: CheckedQuestion | null;
  reason: string | null;
  note: string | null;
  /** Nama berkas gambar yang dipakai soal ini; akan diunggah saat disimpan. */
  images: string[];
};

export type ImportResult = { error: string | null; rows: ImportRow[] };

// Tes CPNS tidak mengenal tingkat kesulitan. Kolom di database masih wajib
// diisi, jadi soal baru diberi nilai tetap ini dan tidak pernah dipakai.
export const DEFAULT_DIFFICULTY = "medium";

const LETTERS: readonly AnswerKey[] = ["A", "B", "C", "D", "E"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

const BAD_IMAGE = "Alamat gambar harus dari penyimpanan gambar soal";

/** Kosong menjadi null; selain alamat bucket gambar soal ditolak (undefined). */
function imageUrl(value: unknown, base: string): string | null | undefined {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") return undefined;
  const url = value.trim();
  if (!url) return null;
  return url.startsWith(base) ? url : undefined;
}

type ImageRef = { url: string | null; file: string | null };

/** Gambar satu soal atau opsi: alamat (`image_url`) atau nama berkas (`image`); string = alasan penolakan. */
function imageRef(raw: unknown, context: ImportContext): ImageRef | string {
  const record = isRecord(raw) ? raw : {};
  const url = imageUrl(record.image_url, context.imageBase);
  if (url === undefined) return BAD_IMAGE;
  if (url) return { url, file: null };

  if (record.image === undefined || record.image === null) return { url: null, file: null };
  if (typeof record.image !== "string") return "Nama gambar harus berupa teks";
  const file = record.image.trim();
  if (!file) return { url: null, file: null };
  if (!context.imageFiles.has(file)) return `Gambar "${file}" tidak ada di berkas yang dipilih`;
  return { url: null, file };
}

/**
 * Soal dianggap sama hanya bila pertanyaan, gambar, dan semua opsinya sama. Teks pertanyaan saja tidak
 * cukup: soal gambar memakai kalimat yang sama untuk gambar yang berbeda.
 */
export function duplicateKey(body: string, imageUrl: string | null, options: readonly OptionInput[]): string {
  return JSON.stringify([body.trim(), imageUrl ?? "", options.map((option) => [option.text.trim(), option.image_url ?? ""])]);
}

// Kode boleh ditulis huruf kecil ("t01").
function findCode(value: string, codes: { has(code: string): boolean }): string | null {
  if (codes.has(value)) return value;
  const upper = value.toUpperCase();
  return codes.has(upper) ? upper : null;
}

export function checkQuestion(raw: unknown, context: ImportContext): Checked {
  const reject = (reason: string): Checked => ({ question: null, reason });
  if (!isRecord(raw)) return reject("Bentuknya bukan soal");

  const body = text(raw.body);
  if (!body) return reject("Pertanyaannya kosong");

  const questionImage = imageRef(raw, context);
  if (typeof questionImage === "string") return reject(questionImage);

  if (!Array.isArray(raw.options) || raw.options.length < 4 || raw.options.length > 5) {
    return reject("Opsi harus 4 atau 5");
  }
  // Alamat gambar, termasuk yang belum diunggah, untuk mengenali soal kembar.
  const address = (image: ImageRef) => image.url ?? (image.file ? context.imageFiles.get(image.file) : undefined);
  const options: OptionInput[] = [];
  const keyOptions: OptionInput[] = [];
  const images = questionImage.file ? [questionImage.file] : [];
  for (const option of raw.options as unknown[]) {
    const optionImage = imageRef(option, context);
    if (typeof optionImage === "string") return reject(optionImage);
    const optionText = text(isRecord(option) ? option.text : option);
    if (!optionText && !optionImage.url && !optionImage.file) return reject("Ada opsi yang kosong");
    options.push(optionImage.url ? { text: optionText, image_url: optionImage.url } : { text: optionText });
    keyOptions.push({ text: optionText, image_url: address(optionImage) });
    if (optionImage.file) images.push(optionImage.file);
  }

  const topicText = text(raw.topic_code);
  if (!topicText) return reject("Topik tidak diisi");
  const topic = findCode(topicText, context.topics);
  const testType = topic ? context.topics.get(topic) : undefined;
  if (!topic || !testType) return reject(`Topik ${topicText} tidak ada`);
  // Soal TKP tidak punya satu kunci, jadi ditolak sebelum kuncinya diperiksa.
  if (context.closedTopics.has(topic)) return reject(`Topik ${topic} belum bisa diisi: nilai per opsi menyusul`);
  // Soal SKD di CAT BKN selalu A–E.
  if (testType === "skd" && options.length !== 5) return reject("Soal SKD harus 5 opsi (A–E)");

  // "b", "B." dan "B)" dibaca sebagai B.
  const answer = text(raw.answer_key).replace(/[.)]$/, "").toUpperCase();
  if (!answer) return reject("Kunci jawaban tidak diisi");
  const answerKey = LETTERS.slice(0, options.length).find((letter) => letter === answer);
  if (!answerKey) {
    return reject(`Kuncinya ${answer}, padahal opsinya hanya A–${LETTERS[options.length - 1]}`);
  }

  const key = duplicateKey(body, address(questionImage) ?? null, keyOptions);
  if (context.existing.has(key)) return reject("Soal ini sudah ada");

  const sourceText = text(raw.source_code);
  const source = sourceText ? findCode(sourceText, context.sourceCodes) : null;

  return {
    question: {
      test_type_code: testType,
      topic_code: topic,
      body,
      image_url: questionImage.url,
      options,
      answer_key: answerKey,
      explanation: text(raw.explanation) || null,
      source_code: source,
      source_detail: text(raw.source_detail) || null,
    },
    key,
    note: sourceText && !source ? `Sumber ${sourceText} tidak dikenal, dikosongkan` : null,
    images,
  };
}

// Jawaban AI yang disalin mentah sering dibungkus pagar ```json.
function readItems(input: string): { items: unknown[]; wrapper: Record<string, unknown> | null } | { error: string } {
  const json = input
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { error: "File bukan JSON yang benar" };
  }

  const items = isRecord(data) ? data.questions : data;
  if (!Array.isArray(items) || items.length === 0) return { error: "Tidak ada soal di file ini" };
  return { items, wrapper: isRecord(data) ? data : null };
}

// Di JSON, `\frac` yang ditulis dengan satu garis miring lolos tanpa error: `\f` berubah menjadi karakter
// kendali dan sisanya "rac". Hal yang sama terjadi pada `\beta`, `\times`, dan `\rho`. `\neq` tidak bisa
// dikenali karena hasilnya baris baru biasa.
const BROKEN_ANYWHERE = /[\b\f]|\r(?!\n)/;
// Tab dan baris baru Windows di luar rumus itu wajar, jadi hanya diperiksa di dalam rumus.
const MATH_CHUNK = /\$\$[\s\S]*?\$\$|\$[^$\n]*\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g;

function hasBrokenLatex(value: string): boolean {
  return BROKEN_ANYWHERE.test(value) || (value.match(MATH_CHUNK) ?? []).some((chunk) => /\t[a-z]/.test(chunk));
}

/** Bagian soal yang rumusnya rusak, atau null bila tidak ada. */
function brokenLatexIn(question: CheckedQuestion): string | null {
  if (hasBrokenLatex(question.body)) return "pertanyaan";
  const option = question.options.findIndex((item) => hasBrokenLatex(item.text));
  if (option >= 0) return `opsi ${LETTERS[option]}`;
  return hasBrokenLatex(question.explanation ?? "") ? "pembahasan" : null;
}

export function parseImport(input: string, context: ImportContext): ImportResult {
  const read = readItems(input);
  if ("error" in read) return { error: read.error, rows: [] };

  const seen = new Set(context.existing);
  const rows = read.items.map((item: unknown, index): ImportRow => {
    const checked = checkQuestion(item, { ...context, existing: seen });
    const preview = (isRecord(item) && text(item.body).slice(0, 80)) || "(tanpa pertanyaan)";
    const skip = (reason: string): ImportRow => ({ number: index + 1, preview, question: null, reason, note: null, images: [] });
    if (checked.question === null) return skip(checked.reason);
    // Hanya untuk impor: isian form bukan JSON, jadi garis miringnya tidak termakan.
    const broken = brokenLatexIn(checked.question);
    if (broken) return skip(`Rumus rusak di ${broken}: garis miring LaTeX harus ditulis ganda, misalnya \\\\frac`);
    seen.add(checked.key);
    return { number: index + 1, preview, question: checked.question, reason: null, note: checked.note, images: checked.images };
  });

  return { error: null, rows };
}

/**
 * Mengganti nama berkas gambar (`image`) di file impor dengan alamatnya (`image_url`), setelah
 * gambarnya diunggah. Nama yang tidak punya alamat dibiarkan, dan teks yang bukan JSON dikembalikan apa adanya.
 */
export function attachImageUrls(input: string, urlByName: ReadonlyMap<string, string>): string {
  const read = readItems(input);
  if ("error" in read) return input;

  const attach = (value: unknown): unknown => {
    if (!isRecord(value) || typeof value.image !== "string") return value;
    const url = urlByName.get(value.image.trim());
    if (!url) return value;
    const rest: Record<string, unknown> = { ...value, image_url: url };
    delete rest.image;
    return rest;
  };

  const items = read.items.map((item) => {
    const withImage = attach(item);
    if (!isRecord(withImage) || !Array.isArray(withImage.options)) return withImage;
    return { ...withImage, options: withImage.options.map(attach) };
  });
  return JSON.stringify(read.wrapper ? { ...read.wrapper, questions: items } : items);
}
