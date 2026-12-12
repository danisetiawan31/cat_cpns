import type { AnswerResult } from "../practice/types";
import type { CellState } from "../quiz/session";
import type { TryoutPaper } from "./types";

// Satu tryout, disimpan utuh di browser peserta.

export type Answer = { choice: string | null; doubt: boolean };

export type Attempt = {
  version: 1;
  paper: TryoutPaper;
  answers: Answer[];
  current: number;
  /** Jam tryout berakhir, epoch milidetik. */
  endsAt: number;
  finishedAt: number | null;
  /** Kunci dan pembahasan per id soal; terisi setelah dinilai. */
  results: Record<string, AnswerResult> | null;
};

export function createAttempt(paper: TryoutPaper, now: number): Attempt {
  return {
    version: 1,
    paper,
    answers: paper.questions.map(() => ({ choice: null, doubt: false })),
    current: 0,
    endsAt: now + paper.durationSeconds * 1000,
    finishedAt: null,
    results: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isQuestion(value: unknown) {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.body === "string" &&
    typeof value.topicCode === "string" &&
    typeof value.topicName === "string" &&
    Array.isArray(value.options)
  );
}

function isAnswer(value: unknown) {
  return isRecord(value) && (value.choice === null || typeof value.choice === "string") && typeof value.doubt === "boolean";
}

// Isi penyimpanan browser tidak dipercaya: bisa rusak atau dari versi lama.
export function parseAttempt(raw: string | null): Attempt | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value) || value.version !== 1) return null;

  const { paper, answers, current, endsAt, finishedAt, results } = value;
  if (!isRecord(paper) || !Array.isArray(paper.questions) || paper.questions.length === 0) return null;
  if (!paper.questions.every(isQuestion)) return null;
  if (typeof paper.durationSeconds !== "number" || typeof paper.correctScore !== "number") return null;
  if (!Array.isArray(answers) || answers.length !== paper.questions.length || !answers.every(isAnswer)) return null;
  if (typeof current !== "number" || !Number.isInteger(current) || current < 0 || current >= answers.length) return null;
  if (typeof endsAt !== "number") return null;
  if (finishedAt !== null && typeof finishedAt !== "number") return null;
  if (results !== null && !isRecord(results)) return null;

  return value as Attempt;
}

export function secondsLeft(attempt: Attempt, now: number): number {
  return Math.max(0, Math.ceil((attempt.endsAt - now) / 1000));
}

/** Menutup tryout. Bila waktunya sudah lewat, yang dicatat tetap jam berakhirnya. */
export function finish(attempt: Attempt, now: number): Attempt {
  if (attempt.finishedAt !== null) return attempt;
  return { ...attempt, finishedAt: Math.min(now, attempt.endsAt) };
}

/** Mengubah jawaban; ditolak bila tryout sudah selesai atau waktunya habis. */
export function answer(attempt: Attempt, index: number, change: Partial<Answer>, now: number): Attempt {
  if (attempt.finishedAt !== null || now >= attempt.endsAt) return attempt;
  return {
    ...attempt,
    answers: attempt.answers.map((item, i) => (i === index ? { ...item, ...change } : item)),
  };
}

export function formatClock(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const rest = String(seconds % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${minutes}:${rest}` : `${minutes}:${rest}`;
}

export function workState({ choice }: Answer): CellState {
  return choice ? "done" : "idle";
}

/** Sisa waktu (detik) saat peringatan mulai: 5 menit, atau seperlima durasi bila tryoutnya pendek. */
export function warningSeconds(durationSeconds: number): number {
  return Math.min(5 * 60, Math.floor(durationSeconds / 5));
}

/** Kalimat peringatan waktu; null selama belum perlu. */
export function timeNotice(left: number, durationSeconds: number): string | null {
  const warning = warningSeconds(durationSeconds);
  if (left <= 0 || left > warning) return null;
  if (warning > 60 && left <= 60) return "Tinggal 1 menit lagi.";
  return warning === 5 * 60 ? "Tinggal 5 menit lagi." : "Waktu hampir habis.";
}

/** Soal yang layak dilihat sebelum selesai: yang belum dijawab dulu, lalu yang ragu-ragu. */
export function toCheck(answers: Answer[]): { index: number; kind: "empty" | "doubt" } | null {
  const empty = answers.findIndex((item) => !item.choice);
  if (empty >= 0) return { index: empty, kind: "empty" };
  const doubt = answers.findIndex((item) => item.doubt);
  return doubt >= 0 ? { index: doubt, kind: "doubt" } : null;
}

/** "hari ini", "kemarin", atau "3 hari lalu", menurut tanggal kalender. */
export function dayLabel(then: number, now: number): string {
  const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0);
  const days = Math.round((startOfDay(now) - startOfDay(then)) / 86_400_000);
  if (days <= 0) return "hari ini";
  return days === 1 ? "kemarin" : `${days} hari lalu`;
}

/** "kurang dari 1 menit" atau "74 menit", dari mulai sampai selesai. */
export function timeUsedLabel(attempt: Attempt): string {
  const startedAt = attempt.endsAt - attempt.paper.durationSeconds * 1000;
  const seconds = ((attempt.finishedAt ?? attempt.endsAt) - startedAt) / 1000;
  return seconds < 60 ? "kurang dari 1 menit" : `${Math.round(seconds / 60)} menit`;
}

export type TopicScore = { code: string; name: string; correct: number; total: number };
export type TopicResult = TopicScore & { wrong: number; empty: number };

/** Topik yang paling perlu diulang: persentase benar terendah, lalu yang paling banyak salahnya. */
export function weakestTopics(topics: TopicScore[], limit = 3): TopicScore[] {
  const missed = (topic: TopicScore) => topic.total - topic.correct;
  return topics
    .filter((topic) => missed(topic) > 0)
    .sort((a, b) => a.correct / a.total - b.correct / b.total || missed(b) - missed(a) || a.code.localeCompare(b.code))
    .slice(0, limit);
}

/** Topik yang paling banyak kehilangan poin di depan; bila sama, yang persentase benarnya lebih rendah. */
export function byPointsLost<T extends TopicScore>(topics: T[]): T[] {
  const missed = (topic: T) => topic.total - topic.correct;
  return [...topics].sort(
    (a, b) => missed(b) - missed(a) || a.correct / a.total - b.correct / b.total || a.code.localeCompare(b.code),
  );
}

/** Rata-rata waktu untuk tiap soal yang belum dijawab; null bila tidak ada artinya. */
export function paceDuration(left: number, unanswered: number): string | null {
  if (left <= 0 || unanswered <= 0) return null;
  const seconds = Math.floor(left / unanswered);
  return seconds < 120 ? `${seconds} detik` : `${Math.floor(seconds / 60)} menit`;
}

export function paceLabel(left: number, unanswered: number): string | null {
  const duration = paceDuration(left, unanswered);
  return duration && `${duration} per soal tersisa`;
}

/** Berapa soal bertanda ragu-ragu, dan berapa di antaranya ternyata benar. */
export function doubtSummary(attempt: Attempt) {
  let total = 0;
  let correct = 0;
  attempt.paper.questions.forEach((question, index) => {
    const key = attempt.results?.[question.id]?.answerKey;
    const { choice, doubt } = attempt.answers[index];
    if (!key || !doubt) return;
    total++;
    if (choice === key) correct++;
  });
  return { total, correct };
}

export type ReviewFilter = "all" | "missed" | "wrong" | "empty" | "doubt";

/** Nomor soal (mulai dari 0) yang tampil di pembahasan untuk saringan tertentu. */
export function reviewIndices(attempt: Attempt, filter: ReviewFilter): number[] {
  return attempt.paper.questions.flatMap((question, index) => {
    const key = attempt.results?.[question.id]?.answerKey;
    const { choice, doubt } = attempt.answers[index];
    const match = {
      all: true,
      missed: Boolean(key && choice !== key),
      // Soal yang sudah ditarik tidak punya kunci: bukan salah, bukan kosong.
      wrong: Boolean(key && choice && choice !== key),
      empty: Boolean(key && !choice),
      doubt,
    }[filter];
    return match ? [index] : [];
  });
}

export function grade(attempt: Attempt) {
  const { questions, correctScore } = attempt.paper;
  const topics = new Map<string, TopicResult>();
  let correct = 0;
  let wrong = 0;
  let empty = 0;

  questions.forEach((question, index) => {
    const result = attempt.results?.[question.id];
    // Soal yang ditarik admin saat tryout berlangsung tidak punya kunci: tidak dihitung.
    if (!result) return;

    const topic = topics.get(question.topicCode) ?? {
      code: question.topicCode,
      name: question.topicName,
      correct: 0,
      total: 0,
      wrong: 0,
      empty: 0,
    };
    topics.set(topic.code, topic);
    topic.total++;

    const { choice } = attempt.answers[index];
    if (!choice) {
      empty++;
      topic.empty++;
    } else if (choice === result.answerKey) {
      correct++;
      topic.correct++;
    } else {
      wrong++;
      topic.wrong++;
    }
  });

  return {
    correct,
    wrong,
    empty,
    score: correct * correctScore,
    maxScore: (correct + wrong + empty) * correctScore,
    topics: [...topics.values()].sort((a, b) => a.code.localeCompare(b.code)),
  };
}
