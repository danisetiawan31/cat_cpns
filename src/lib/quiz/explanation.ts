/**
 * Menata pembahasan untuk dibaca. Bank soal menyimpannya sebagai satu paragraf berlabel
 * ("Jawaban: D. ... Jebakan: ... Cek: ... Trik: ..."); fungsi ini memecahnya saat tampil
 * supaya terbaca seperti penjelasan, tanpa mengubah isi di database.
 * Teks yang bukan bentuk itu (ditulis admin, atau sudah memakai baris baru) dikembalikan apa adanya.
 */

import { maskMath } from "./math";

export type ExplanationNote = { lead: string; text: string };

export type ParsedExplanation = {
  /** Langkah atau alasan, sudah dibagi menjadi paragraf pendek. */
  paragraphs: string[];
  /** Huruf jawaban benar bila pembahasan menyebutnya; null bila tidak ada. */
  answer: string | null;
  /** Catatan tambahan setelah langkah: jebakan, cek ulang, trik. */
  notes: ExplanationNote[];
};

/** Panjang paragraf yang dituju. Kalimat tidak dipotong, jadi satu kalimat panjang boleh melewatinya. */
const PARAGRAPH_TARGET = 140;

const LEADS: Record<string, string> = {
  Jebakan: "Hati-hati:",
  Cek: "Cek ulang:",
  Trik: "Trik:",
};

// Label hanya sah di awal teks atau di awal kalimat, supaya "Hasil Cek: ..." tidak ikut terpotong.
const LABEL = /(?<=^|[.!?]\s)(Jawaban|Jebakan|Cek|Trik):\s*/g;

// Batas kalimat: tanda akhir lalu spasi lalu huruf besar, angka, atau kurung. "14.000" dan "08.00" aman
// karena titiknya tidak diikuti spasi.
const SENTENCE_BREAK = /(?<=[.!?])\s+(?=[A-Z0-9(])/;

export function parseExplanation(text: string): ParsedExplanation {
  const { masked, restore } = maskMath(text.trim());
  const { paragraphs, answer, notes } = parseMasked(masked);

  return { paragraphs: paragraphs.map(restore), answer, notes: notes.map((note) => ({ ...note, text: restore(note.text) })) };
}

function parseMasked(trimmed: string): ParsedExplanation {

  if (/\n/.test(trimmed)) {
    return { paragraphs: trimmed.split(/\n+/).map((line) => line.trim()).filter(Boolean), answer: null, notes: [] };
  }

  const labels = [...trimmed.matchAll(LABEL)];
  if (labels.length === 0) return { paragraphs: trimmed ? [trimmed] : [], answer: null, notes: [] };

  let answer: string | null = null;
  const body: string[] = [trimmed.slice(0, labels[0].index)];
  const notes: ExplanationNote[] = [];

  labels.forEach((label, i) => {
    const end = labels[i + 1]?.index ?? trimmed.length;
    const content = trimmed.slice(label.index + label[0].length, end).trim();
    const name = label[1];

    if (name === "Jawaban") {
      const letter = content.match(/^([A-E])\.?(?:\s+|$)([\s\S]*)$/);
      if (letter && answer === null) {
        answer = letter[1];
        body.push(letter[2]);
      } else {
        body.push(content);
      }
    } else if (content) {
      notes.push({ lead: LEADS[name], text: content });
    }
  });

  return { paragraphs: pack(body.join(" ").trim()), answer, notes };
}

function pack(body: string): string[] {
  if (!body) return [];

  const paragraphs: string[] = [];
  let current = "";
  for (const sentence of body.split(SENTENCE_BREAK)) {
    if (current && current.length + 1 + sentence.length > PARAGRAPH_TARGET) {
      paragraphs.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) paragraphs.push(current);
  return paragraphs;
}
