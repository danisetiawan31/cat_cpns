// Hal-hal kecil untuk tampilan daftar soal admin.

import type { OptionInput } from "./import";

/** Kelompok warna topik: tiga subtes SKD, dan SKB. */
export type Tone = "twk" | "tiu" | "tkp" | "skb";

const SECTION_TONES: Record<string, Tone> = { TWK: "twk", TIU: "tiu", TKP: "tkp" };

/** Warna dan label kelompok satu topik: subtesnya, atau jenis tesnya bila tanpa subtes (SKB). */
export function topicGroup(topic: { test_type_code: string; section_code: string | null }): { tone: Tone; label: string } {
  const label = topic.section_code ?? topic.test_type_code.toUpperCase();
  return { tone: SECTION_TONES[label] ?? "skb", label };
}

/** Jumlah gambar satu soal: gambar soalnya dan gambar opsinya. */
export function imageCount(imageUrl: string | null, options: readonly OptionInput[]): number {
  return (imageUrl ? 1 : 0) + options.filter((option) => option.image_url).length;
}
