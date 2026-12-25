import "server-only";
import { cache } from "react";
import type { TestTypeCode } from "@/lib/config";
import { createServiceClient } from "@/lib/supabase/service";
import { isUuid, optionScores, shuffle, toPublicQuestion } from "./select";
import type { AnswerResult, HomeData, PublicQuestion, Scoring, TestOutline, Topic } from "./types";

// Semua pembacaan di file ini dibatasi ke soal berstatus 'verified'.

export const getHomeData = cache(async (testType: TestTypeCode): Promise<HomeData> => {
  const supabase = await createServiceClient();
  const [rules, topics] = await Promise.all([
    supabase.from("test_types").select("question_count, duration_minutes, correct_score").eq("code", testType).single(),
    supabase
      .from("topics")
      .select("code, name, category, section_code")
      .eq("test_type_code", testType)
      .order("category")
      .order("code"),
  ]);
  if (rules.error) throw new Error(`Gagal membaca jenis tes: ${rules.error.message}`);
  if (topics.error) throw new Error(`Gagal membaca topik: ${topics.error.message}`);

  const counted = await Promise.all(
    topics.data.map(async (topic) => ({
      code: topic.code,
      name: topic.name,
      category: topic.category as Topic["category"],
      available: await countQuestions(supabase, [topic.code]),
      sectionCode: topic.section_code,
    })),
  );

  return {
    testType: {
      questionCount: rules.data.question_count,
      durationMinutes: rules.data.duration_minutes,
      correctScore: rules.data.correct_score,
    },
    topics: counted,
  };
});

/** Aturan tes beserta subtesnya, urut menurut `position`; subtesnya kosong untuk jenis tes tanpa subtes. */
export const getTestOutline = cache(async (testType: TestTypeCode): Promise<TestOutline> => {
  const supabase = await createServiceClient();
  const [rules, sections] = await Promise.all([
    supabase.from("test_types").select("question_count, duration_minutes, correct_score").eq("code", testType).single(),
    supabase
      .from("sections")
      .select("code, name, question_count, passing_score, scoring")
      .eq("test_type_code", testType)
      .order("position"),
  ]);
  if (rules.error) throw new Error(`Gagal membaca jenis tes: ${rules.error.message}`);
  if (sections.error) throw new Error(`Gagal membaca subtes: ${sections.error.message}`);

  return {
    questionCount: rules.data.question_count,
    durationMinutes: rules.data.duration_minutes,
    maxScore: rules.data.question_count * rules.data.correct_score,
    sections: sections.data.map((section) => ({
      code: section.code,
      name: section.name,
      questionCount: section.question_count,
      passingScore: section.passing_score,
      scoring: section.scoring as Scoring,
    })),
  };
});

type Supabase = Awaited<ReturnType<typeof createServiceClient>>;

/** Yang bisa dilatih: satu topik, atau satu subtes (`section`) yang soalnya dicampur dari semua topiknya. */
export type PracticeTarget = {
  topic: Topic;
  testType: TestTypeCode;
  correctScore: number;
  scope: "topic" | "section";
  /** Dinilai per opsi (TKP). */
  scored: boolean;
};

/**
 * Target halaman latihan menurut kodenya; null bila kodenya tidak dikenal.
 * Kode topik (I01) dan kode subtes (TIU) tidak pernah sama, dan kode topik unik di semua jenis tes.
 */
export async function getPracticeTopic(code: string): Promise<PracticeTarget | null> {
  const supabase = await createServiceClient();
  const [topic, section] = await Promise.all([
    supabase
      .from("topics")
      .select("code, name, category, test_type_code, section_code, sections(scoring)")
      .eq("code", code)
      .maybeSingle(),
    supabase.from("sections").select("code, name, test_type_code, scoring").eq("code", code).maybeSingle(),
  ]);
  if (topic.error) throw new Error(`Gagal membaca topik: ${topic.error.message}`);
  if (section.error) throw new Error(`Gagal membaca subtes: ${section.error.message}`);

  if (topic.data) {
    const testType = topic.data.test_type_code as TestTypeCode;
    return {
      topic: {
        code: topic.data.code,
        name: topic.data.name,
        category: topic.data.category as Topic["category"],
        available: await countQuestions(supabase, [topic.data.code]),
        sectionCode: topic.data.section_code,
      },
      testType,
      correctScore: await getCorrectScore(supabase, testType),
      scope: "topic",
      scored: topic.data.sections?.scoring === "points",
    };
  }

  if (!section.data) return null;
  const testType = section.data.test_type_code as TestTypeCode;
  return {
    topic: {
      code: section.data.code,
      name: section.data.name,
      category: "core",
      available: await countQuestions(supabase, await topicCodesOf(supabase, section.data.code)),
      sectionCode: section.data.code,
    },
    testType,
    correctScore: await getCorrectScore(supabase, testType),
    scope: "section",
    scored: section.data.scoring === "points",
  };
}

async function getCorrectScore(supabase: Supabase, testType: TestTypeCode) {
  const rules = await supabase.from("test_types").select("correct_score").eq("code", testType).single();
  if (rules.error) throw new Error(`Gagal membaca jenis tes: ${rules.error.message}`);
  return rules.data.correct_score;
}

/** Kode topik yang soalnya ikut dilatih: semua topik subtes bila `code` kode subtes, selain itu `code` sendiri. */
async function topicCodesOf(supabase: Supabase, code: string): Promise<string[]> {
  const { data, error } = await supabase.from("topics").select("code").eq("section_code", code);
  if (error) throw new Error(`Gagal membaca topik subtes: ${error.message}`);
  return data.length > 0 ? data.map((topic) => topic.code) : [code];
}

async function countQuestions(supabase: Supabase, topicCodes: string[]) {
  const { count, error } = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .in("topic_code", topicCodes)
    .eq("status", "verified");
  if (error) throw new Error(`Gagal menghitung soal: ${error.message}`);
  return count ?? 0;
}

/** Soal acak untuk latihan; `code` boleh kode topik atau kode subtes. */
export async function getPracticeQuestions(code: string, count: number): Promise<PublicQuestion[]> {
  const supabase = await createServiceClient();
  // answer_key dan explanation sengaja tidak diambil; skor di options dibuang toPublicQuestion.
  const { data, error } = await supabase
    .from("questions")
    .select("id, body, image_url, options")
    .in("topic_code", await topicCodesOf(supabase, code))
    .eq("status", "verified");
  if (error) throw new Error(`Gagal membaca soal: ${error.message}`);

  return shuffle(data, Math.random).slice(0, count).map(toPublicQuestion);
}

export async function findAnswer(questionId: string): Promise<AnswerResult | null> {
  if (!isUuid(questionId)) return null;

  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("questions")
    .select("answer_key, explanation, source_detail, options, sources(name)")
    .eq("id", questionId)
    .eq("status", "verified")
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca jawaban: ${error.message}`);
  return data ? toAnswerResult(data) : null;
}

export function toAnswerResult(row: {
  answer_key: string;
  explanation: string | null;
  source_detail: string | null;
  options: unknown;
  sources: { name: string } | null;
}): AnswerResult {
  const scores = optionScores(row.options);
  return {
    ...(scores && { scores }),
    answerKey: row.answer_key,
    explanation: row.explanation,
    source: [row.sources?.name, row.source_detail].filter(Boolean).join(", ") || null,
  };
}
