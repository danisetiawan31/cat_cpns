export type Option = { letter: string; text: string; imageUrl: string | null };

// Soal seperti yang dikirim ke browser peserta: tanpa kunci dan pembahasan.
export type PublicQuestion = { id: string; body: string; imageUrl: string | null; options: Option[] };

export type AnswerResult = { answerKey: string; explanation: string | null; source: string | null };

export type Topic = { code: string; name: string; category: "core" | "supplementary"; available: number };

export type HomeData = {
  testType: { questionCount: number; durationMinutes: number; correctScore: number };
  topics: Topic[];
};
