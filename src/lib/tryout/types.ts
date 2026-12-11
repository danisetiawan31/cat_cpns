import type { PublicQuestion } from "../practice/types";

// Nama topik ikut dikirim untuk rincian nilai per topik.
export type TryoutQuestion = PublicQuestion & { topicCode: string; topicName: string };

export type TryoutPaper = { questions: TryoutQuestion[]; durationSeconds: number; correctScore: number };
