import type { PublicQuestion } from "./types";

type QuestionRow = { id: string; body: string; image_url: string | null; options: unknown };

const LETTERS = "ABCDE";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Hanya field yang disebut di sini yang sampai ke peserta.
export function toPublicQuestion(row: QuestionRow): PublicQuestion {
  // Bentuk options dijaga oleh aturan di database.
  const options = row.options as { text: string; image_url?: string | null }[];
  return {
    id: row.id,
    body: row.body,
    imageUrl: row.image_url,
    options: options.map((option, index) => ({
      letter: LETTERS[index],
      text: option.text,
      imageUrl: option.image_url ?? null,
    })),
  };
}

/** Skor per opsi soal TKP, urut A sampai E; null untuk soal berkunci tunggal. Baru dikirim setelah dijawab. */
export function optionScores(options: unknown): number[] | null {
  if (!Array.isArray(options) || options.length === 0) return null;
  const scores = options.map((option) => (option as { score?: unknown } | null)?.score);
  return scores.every((score) => typeof score === "number") ? (scores as number[]) : null;
}

// Acak Fisher-Yates pada salinan daftar.
export function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Pilihan jumlah soal: 10, 20, atau semua. Yang melebihi soal tersedia tidak ditawarkan.
export function countChoices(available: number): number[] {
  if (available <= 0) return [];
  return [...[10, 20].filter((count) => count < available), available];
}

/** Jumlah yang diketik peserta, dirapikan ke 1 sampai soal yang tersedia. */
export function clampCount(value: number, available: number): number {
  if (Number.isNaN(value)) return 1;
  return Math.min(available, Math.max(1, Math.floor(value)));
}

// Membaca ?jumlah= dari alamat halaman. null berarti peserta diminta memilih.
export function parseCount(value: string | undefined, available: number): number | null {
  const count = Number(value);
  if (!Number.isInteger(count) || count <= 0 || available <= 0) return null;
  return Math.min(count, available);
}

export function isUuid(value: string): boolean {
  return UUID.test(value);
}

export function isChoice(value: string): boolean {
  return value.length === 1 && LETTERS.includes(value);
}
