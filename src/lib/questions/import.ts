// Memeriksa soal dari file impor maupun form. Sengaja longgar: soal hanya
// ditolak bila tidak bisa dikerjakan; hal kecil dibereskan otomatis.

import type { TestTypeCode } from "@/lib/config";

export type AnswerKey = "A" | "B" | "C" | "D" | "E";

export type QuestionInput = {
  topic_code: string;
  body: string;
  options: { text: string }[];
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
  existingBodies: Set<string>;
};

export type Checked =
  | { question: CheckedQuestion; note: string | null }
  | { question: null; reason: string };

export type ImportRow = {
  number: number;
  preview: string;
  question: CheckedQuestion | null;
  reason: string | null;
  note: string | null;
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

  if (!Array.isArray(raw.options) || raw.options.length < 4 || raw.options.length > 5) {
    return reject("Opsi harus 4 atau 5");
  }
  const options = raw.options.map((option: unknown) => ({
    text: text(isRecord(option) ? option.text : option),
  }));
  if (options.some((option) => !option.text)) return reject("Ada opsi yang kosong");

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
  const key = text(raw.answer_key).replace(/[.)]$/, "").toUpperCase();
  if (!key) return reject("Kunci jawaban tidak diisi");
  const answerKey = LETTERS.slice(0, options.length).find((letter) => letter === key);
  if (!answerKey) {
    return reject(`Kuncinya ${key}, padahal opsinya hanya A–${LETTERS[options.length - 1]}`);
  }

  if (context.existingBodies.has(body)) return reject("Soal ini sudah ada");

  const sourceText = text(raw.source_code);
  const source = sourceText ? findCode(sourceText, context.sourceCodes) : null;

  return {
    question: {
      test_type_code: testType,
      topic_code: topic,
      body,
      options,
      answer_key: answerKey,
      explanation: text(raw.explanation) || null,
      source_code: source,
      source_detail: text(raw.source_detail) || null,
    },
    note: sourceText && !source ? `Sumber ${sourceText} tidak dikenal, dikosongkan` : null,
  };
}

export function parseImport(input: string, context: ImportContext): ImportResult {
  // Jawaban AI yang disalin mentah sering dibungkus pagar ```json.
  const json = input
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { error: "File bukan JSON yang benar", rows: [] };
  }

  const items = isRecord(data) ? data.questions : data;
  if (!Array.isArray(items) || items.length === 0) {
    return { error: "Tidak ada soal di file ini", rows: [] };
  }

  const seen = new Set(context.existingBodies);
  const rows = items.map((item: unknown, index): ImportRow => {
    const checked = checkQuestion(item, { ...context, existingBodies: seen });
    const preview = (isRecord(item) && text(item.body).slice(0, 80)) || "(tanpa pertanyaan)";
    if (checked.question === null) {
      return { number: index + 1, preview, question: null, reason: checked.reason, note: null };
    }
    seen.add(checked.question.body);
    return { number: index + 1, preview, question: checked.question, reason: null, note: checked.note };
  });

  return { error: null, rows };
}
