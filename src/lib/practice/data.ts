import "server-only";
import { DEFAULT_TEST_TYPE } from "@/lib/config";
import { createServiceClient } from "@/lib/supabase/service";
import { isUuid, shuffle, toPublicQuestion } from "./select";
import type { AnswerResult, HomeData, PublicQuestion, Topic } from "./types";

// Semua pembacaan di file ini dibatasi ke soal berstatus 'verified'.

export async function getHomeData(): Promise<HomeData> {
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
    topics.data.map(async (topic) => {
      const { count, error } = await supabase
        .from("questions")
        .select("id", { count: "exact", head: true })
        .eq("test_type_code", DEFAULT_TEST_TYPE)
        .eq("topic_code", topic.code)
        .eq("status", "verified");
      if (error) throw new Error(`Gagal menghitung soal: ${error.message}`);
      return {
        code: topic.code,
        name: topic.name,
        category: topic.category as Topic["category"],
        available: count ?? 0,
      };
    }),
  );

  return {
    testType: {
      questionCount: testType.data.question_count,
      durationMinutes: testType.data.duration_minutes,
      correctScore: testType.data.correct_score,
    },
    topics: counted,
  };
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
  if (!data) return null;

  return {
    answerKey: data.answer_key,
    explanation: data.explanation,
    source: [data.sources?.name, data.source_detail].filter(Boolean).join(", ") || null,
  };
}
