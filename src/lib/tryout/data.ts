import "server-only";
import type { TestTypeCode } from "@/lib/config";
import { toAnswerResult } from "@/lib/practice/data";
import { toPublicQuestion } from "@/lib/practice/select";
import type { AnswerResult } from "@/lib/practice/types";
import { createServiceClient } from "@/lib/supabase/service";
import { getTopicInfo } from "@/lib/topics";
import { pickBalanced, topicShares } from "./select";
import type { TryoutPaper } from "./types";

// Semua pembacaan di file ini dibatasi ke soal berstatus 'verified'.

type Client = Awaited<ReturnType<typeof createServiceClient>>;

async function readTestType(supabase: Client, testType: TestTypeCode) {
  const { data, error } = await supabase
    .from("test_types")
    .select("question_count, duration_minutes, correct_score")
    .eq("code", testType)
    .single();
  if (error) throw new Error(`Gagal membaca jenis tes: ${error.message}`);
  return {
    questionCount: data.question_count,
    durationMinutes: data.duration_minutes,
    correctScore: data.correct_score,
  };
}

// Daftar soal yang boleh masuk tryout: terverifikasi dan dari topik inti.
async function readBank(supabase: Client, testType: TestTypeCode) {
  const topics = await supabase
    .from("topics")
    .select("code, name")
    .eq("test_type_code", testType)
    .eq("category", "core");
  if (topics.error) throw new Error(`Gagal membaca topik: ${topics.error.message}`);

  const questions = await supabase
    .from("questions")
    .select("id, topic_code")
    .eq("test_type_code", testType)
    .eq("status", "verified")
    .in(
      "topic_code",
      topics.data.map((topic) => topic.code),
    );
  if (questions.error) throw new Error(`Gagal membaca soal: ${questions.error.message}`);

  return {
    topicNames: new Map(topics.data.map((topic) => [topic.code, getTopicInfo(topic.code, topic.name).title])),
    items: questions.data.map((row) => ({ id: row.id, topicCode: row.topic_code })),
  };
}

export async function getTryoutInfo(testType: TestTypeCode) {
  const supabase = await createServiceClient();
  const [rules, bank] = await Promise.all([readTestType(supabase, testType), readBank(supabase, testType)]);

  return {
    questionCount: Math.min(bank.items.length, rules.questionCount),
    // Tryout baru dibuka bila soalnya cukup, seperti ujian sungguhan.
    ready: bank.items.length >= rules.questionCount,
    durationSeconds: rules.durationMinutes * 60,
    fullCount: rules.questionCount,
    fullMinutes: rules.durationMinutes,
    correctScore: rules.correctScore,
    // Hanya topik yang punya soal; urut kode.
    topics: topicShares(bank.items, rules.questionCount).map(({ topicCode, min, max }) => ({
      code: topicCode,
      name: bank.topicNames.get(topicCode) ?? topicCode,
      min,
      max,
    })),
  };
}

/** Soal satu tryout, tanpa kunci dan pembahasan; null bila belum ada soal. */
export async function getTryoutPaper(testType: TestTypeCode): Promise<TryoutPaper | null> {
  const supabase = await createServiceClient();
  const [rules, bank] = await Promise.all([readTestType(supabase, testType), readBank(supabase, testType)]);
  if (bank.items.length < rules.questionCount) return null;
  const picked = pickBalanced(bank.items, rules.questionCount, Math.random);

  // answer_key dan explanation sengaja tidak diambil.
  const { data, error } = await supabase
    .from("questions")
    .select("id, body, image_url, options")
    .eq("status", "verified")
    .in(
      "id",
      picked.map((item) => item.id),
    );
  if (error) throw new Error(`Gagal membaca soal: ${error.message}`);

  const rows = new Map(data.map((row) => [row.id, row]));
  const questions = picked.flatMap(({ id, topicCode }) => {
    const row = rows.get(id);
    return row ? [{ ...toPublicQuestion(row), topicCode, topicName: bank.topicNames.get(topicCode) ?? topicCode }] : [];
  });
  if (questions.length === 0) return null;

  return {
    questions,
    durationSeconds: rules.durationMinutes * 60,
    correctScore: rules.correctScore,
  };
}

/** Jumlah soal paling banyak dalam satu tryout. */
export async function getTryoutLimit(testType: TestTypeCode): Promise<number> {
  return (await readTestType(await createServiceClient(), testType)).questionCount;
}

/** Kunci dan pembahasan per id; soal yang sudah tidak terverifikasi tidak ikut. */
export async function findAnswers(ids: string[]): Promise<Record<string, AnswerResult>> {
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("questions")
    .select("id, answer_key, explanation, source_detail, options, sources(name)")
    .eq("status", "verified")
    .in("id", ids);
  if (error) throw new Error(`Gagal membaca jawaban: ${error.message}`);

  return Object.fromEntries(data.map((row) => [row.id, toAnswerResult(row)]));
}
