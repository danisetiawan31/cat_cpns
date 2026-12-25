export type Option = { letter: string; text: string; imageUrl: string | null };

// Soal seperti yang dikirim ke browser peserta: tanpa kunci dan pembahasan.
export type PublicQuestion = { id: string; body: string; imageUrl: string | null; options: Option[] };

export type AnswerResult = {
  answerKey: string;
  explanation: string | null;
  source: string | null;
  /** Skor tiap opsi (A sampai E); hanya ada untuk soal TKP. */
  scores?: number[];
};

export type Topic = {
  code: string;
  name: string;
  category: "core" | "supplementary";
  available: number;
  /** Subtes topik ini (TWK, TIU, TKP); null untuk jenis tes tanpa subtes. */
  sectionCode: string | null;
};

/** "key": satu kunci benar. "points": tiap opsi bernilai sendiri (TKP). */
export type Scoring = "key" | "points";

export type Section = { code: string; name: string; questionCount: number; passingScore: number; scoring: Scoring };

/** Aturan satu jenis tes yang punya subtes. */
export type TestOutline = { questionCount: number; durationMinutes: number; maxScore: number; sections: Section[] };

export type HomeData = {
  testType: { questionCount: number; durationMinutes: number; correctScore: number };
  topics: Topic[];
};
