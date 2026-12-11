"use server";

import { findAnswer } from "@/lib/practice/data";
import { isChoice, isUuid } from "@/lib/practice/select";
import type { AnswerResult } from "@/lib/practice/types";

type CheckResult = { ok: true; result: AnswerResult } | { ok: false; message: string };

// Dipanggil peserta (tanpa login) saat menekan "Periksa jawaban".
// Kunci dan pembahasan baru dikirim setelah peserta memilih jawaban.
export async function checkAnswer(questionId: string, choice: string): Promise<CheckResult> {
  // Isi dari browser tidak dipercaya, termasuk tipenya.
  if (typeof questionId !== "string" || typeof choice !== "string" || !isUuid(questionId) || !isChoice(choice)) {
    return { ok: false, message: "Jawaban tidak bisa diperiksa. Muat ulang halaman, lalu coba lagi." };
  }

  try {
    const result = await findAnswer(questionId);
    return result ? { ok: true, result } : { ok: false, message: "Soal ini sudah tidak tersedia." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Gagal memeriksa jawaban. Coba lagi sebentar." };
  }
}
