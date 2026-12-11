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

/** Terbaru di depan. Tryout yang sudah tercatat tidak ditambahkan lagi. */
export function addScore(history: ScoreRecord[], record: ScoreRecord): ScoreRecord[] {
  if (history.some((item) => item.endsAt === record.endsAt)) return history;
  return [record, ...history].sort((a, b) => b.endsAt - a.endsAt).slice(0, LIMIT);
}
