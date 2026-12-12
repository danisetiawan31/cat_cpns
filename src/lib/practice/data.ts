import "server-only";
import { cache } from "react";
import { DEFAULT_TEST_TYPE } from "@/lib/config";
import { createServiceClient } from "@/lib/supabase/service";
import { isUuid, shuffle, toPublicQuestion } from "./select";
import type { AnswerResult, HomeData, PublicQuestion, Topic } from "./types";

// Semua pembacaan di file ini dibatasi ke soal berstatus 'verified'.

export const getHomeData = cache(async (): Promise<HomeData> => {
  const supabase = await createServiceClient();
  const [testType, topics] = await Promise.all([
    supabase
      .from("test_types")
      .select("question_count, duration_minutes, correct_score")
      .eq("code", DEFAULT_TEST_TYPE)
      .single(),
    supabase
      .from("topics")
      .select("code, name, category")
      .eq("test_type_code", DEFAULT_TEST_TYPE)
      .order("category")
      .order("code"),
  ]);
  if (testType.error) throw new Error(`Gagal membaca jenis tes: ${testType.error.message}`);
  if (topics.error) throw new Error(`Gagal membaca topik: ${topics.error.message}`);

  const counted = await Promise.all(
    topics.data.map(async (topic) => ({
      code: topic.code,
      name: topic.name,
      category: topic.category as Topic["category"],
      available: await countQuestions(supabase, topic.code),
    })),
  );

  return {
    testType: {
      questionCount: testType.data.question_count,
      durationMinutes: testType.data.duration_minutes,
      correctScore: testType.data.correct_score,
    },
    topics: counted,
  };
});

/** Satu topik untuk halaman latihan; null bila kodenya tidak dikenal. */
export async function getPracticeTopic(code: string): Promise<{ topic: Topic; correctScore: number } | null> {
  const supabase = await createServiceClient();
  const [topic, testType] = await Promise.all([
    supabase
      .from("topics")
      .select("code, name, category")
      .eq("test_type_code", DEFAULT_TEST_TYPE)
      .eq("code", code)
      .maybeSingle(),
    supabase.from("test_types").select("correct_score").eq("code", DEFAULT_TEST_TYPE).single(),
  ]);
  if (topic.error) throw new Error(`Gagal membaca topik: ${topic.error.message}`);
  if (testType.error) throw new Error(`Gagal membaca jenis tes: ${testType.error.message}`);
  if (!topic.data) return null;

  return {
    topic: {
      code: topic.data.code,
      name: topic.data.name,
      category: topic.data.category as Topic["category"],
      available: await countQuestions(supabase, topic.data.code),
    },
    correctScore: testType.data.correct_score,
  };
}

async function countQuestions(supabase: Awaited<ReturnType<typeof createServiceClient>>, topicCode: string) {
  const { count, error } = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("test_type_code", DEFAULT_TEST_TYPE)
    .eq("topic_code", topicCode)
    .eq("status", "verified");
  if (error) throw new Error(`Gagal menghitung soal: ${error.message}`);
  return count ?? 0;
}

export async function getPracticeQuestions(topicCode: string, count: number): Promise<PublicQuestion[]> {
  const supabase = await createServiceClient();
  // answer_key dan explanation sengaja tidak diambil.
  const { data, error } = await supabase
    .from("questions")
    .select("id, body, image_url, options")
    .eq("test_type_code", DEFAULT_TEST_TYPE)
    .eq("topic_code", topicCode)
    .eq("status", "verified");
  if (error) throw new Error(`Gagal membaca soal: ${error.message}`);

  return shuffle(data, Math.random).slice(0, count).map(toPublicQuestion);
}

export async function findAnswer(questionId: string): Promise<AnswerResult | null> {
  if (!isUuid(questionId)) return null;

  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("questions")
    .select("answer_key, explanation, source_detail, sources(name)")
    .eq("id", questionId)
    .eq("test_type_code", DEFAULT_TEST_TYPE)
    .eq("status", "verified")
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca jawaban: ${error.message}`);
  return data ? toAnswerResult(data) : null;
}

export function toAnswerResult(row: {
  answer_key: string;
  explanation: string | null;
  source_detail: string | null;
  sources: { name: string } | null;
}): AnswerResult {
  return {
    answerKey: row.answer_key,
    explanation: row.explanation,
    source: [row.sources?.name, row.source_detail].filter(Boolean).join(", ") || null,
  };
}
