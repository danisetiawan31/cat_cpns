"use server";

import { readyTestType, type TestTypeCode } from "@/lib/config";
import { isUuid } from "@/lib/practice/select";
import type { AnswerResult } from "@/lib/practice/types";
import { findAnswers, getTryoutLimit, getTryoutPaper } from "@/lib/tryout/data";
import type { TryoutPaper } from "@/lib/tryout/types";

// Keduanya dipanggil peserta tanpa login.

type StartResult = { ok: true; paper: TryoutPaper } | { ok: false; message: string };
type GradeResult = { ok: true; results: Record<string, AnswerResult> } | { ok: false; message: string };

export async function startTryout(testType: TestTypeCode): Promise<StartResult> {
  try {
    // Isi dari browser tidak dipercaya, termasuk tipenya.
    const ready = readyTestType(testType);
    if (!ready) return { ok: false, message: "Tryout ini belum tersedia." };
    const paper = await getTryoutPaper(ready);
    return paper ? { ok: true, paper } : { ok: false, message: "Soal terverifikasi belum cukup untuk tryout." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Gagal menyiapkan soal. Coba lagi sebentar." };
  }
}

// Dipanggil setelah tryout selesai, untuk mendapat kunci dan pembahasan.
export async function gradeTryout(testType: TestTypeCode, ids: string[]): Promise<GradeResult> {
  const failed = { ok: false, message: "Gagal menghitung nilai. Coba kirim ulang sebentar lagi." } as const;
  try {
    // Isi dari browser tidak dipercaya, termasuk tipenya.
    const ready = readyTestType(testType);
    if (!ready || !Array.isArray(ids) || ids.length === 0 || ids.length > (await getTryoutLimit(ready))) return failed;
    if (!ids.every((id) => typeof id === "string" && isUuid(id))) return failed;

    return { ok: true, results: await findAnswers(ids) };
  } catch (error) {
    console.error(error);
    return failed;
  }
}
