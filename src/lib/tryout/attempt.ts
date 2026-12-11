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

export function workState({ choice, doubt }: Answer): CellState {
  if (doubt) return "doubt";
  return choice ? "done" : "idle";
}

export function grade(attempt: Attempt) {
  const { questions, correctScore } = attempt.paper;
  const topics = new Map<string, { code: string; name: string; correct: number; total: number }>();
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
    };
    topics.set(topic.code, topic);
    topic.total++;

    const { choice } = attempt.answers[index];
    if (!choice) empty++;
    else if (choice === result.answerKey) {
      correct++;
      topic.correct++;
    } else wrong++;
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
