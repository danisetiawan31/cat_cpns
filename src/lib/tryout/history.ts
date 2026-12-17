// Riwayat nilai tryout, disimpan di browser peserta.

/** `endsAt` sekaligus menjadi pengenal tryoutnya. */
export type ScoreRecord = { endsAt: number; finishedAt: number; score: number; maxScore: number };

const LIMIT = 5;

function isRecord(value: unknown): value is ScoreRecord {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return ["endsAt", "finishedAt", "score", "maxScore"].every((key) => typeof item[key] === "number");
}

// Isi penyimpanan browser tidak dipercaya.
export function parseHistory(raw: string | null): ScoreRecord[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter(isRecord).slice(0, LIMIT) : [];
  } catch {
    return [];
  }
}

/**
 * Selisih nilai dengan tryout tepat sebelumnya; null bila belum ada pembanding
 * atau nilai maksimalnya beda (jumlah soalnya lain, jadi tidak sebanding).
 */
export function scoreChange(history: ScoreRecord[], current: Pick<ScoreRecord, "endsAt" | "score" | "maxScore">): number | null {
  const previous = history.find((item) => item.endsAt < current.endsAt);
  return previous && previous.maxScore === current.maxScore ? current.score - previous.score : null;
}

/** Terbaru di depan. Tryout yang sudah tercatat tidak ditambahkan lagi. */
export function addScore(history: ScoreRecord[], record: ScoreRecord): ScoreRecord[] {
  if (history.some((item) => item.endsAt === record.endsAt)) return history;
  return [record, ...history].sort((a, b) => b.endsAt - a.endsAt).slice(0, LIMIT);
}

/** Nilai terbaik dan rata-rata; null bila baru satu tryout atau nilai maksimalnya beda (tidak sebanding). */
export function scoreSummary(records: ScoreRecord[]): { best: number; average: number } | null {
  if (records.length < 2 || records.some((item) => item.maxScore !== records[0].maxScore)) return null;
  const scores = records.map((item) => item.score);
  return { best: Math.max(...scores), average: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) };
}

/** Posisi satu nilai di antara tryout yang tercatat; null bila belum ada pembanding. */
export function scoreStanding(records: ScoreRecord[], current: Pick<ScoreRecord, "endsAt" | "score">) {
  const summary = scoreSummary(records);
  if (!summary) return null;
  const others = records.filter((item) => item.endsAt !== current.endsAt);
  return { count: records.length, average: summary.average, isBest: others.every((item) => current.score > item.score) };
}
