"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { loadImportContext } from "@/lib/questions/context";
import { DEFAULT_DIFFICULTY, parseImport, type ImportResult } from "@/lib/questions/import";

// imageNames: nama berkas gambar yang dipilih admin; isinya baru diunggah saat disimpan.
export async function previewImport(text: string, imageNames: string[]): Promise<ImportResult> {
  const supabase = await requireAdmin();
  return parseImport(text, { ...(await loadImportContext(supabase)), imageFiles: new Set(imageNames) });
}

export async function saveImport(text: string): Promise<{ error: string }> {
  const supabase = await requireAdmin();
  // Diperiksa ulang di server; hasil pratinjau dari browser tidak dipakai.
  const { error, rows } = parseImport(text, await loadImportContext(supabase));
  if (error) return { error };

  const questions = rows.flatMap((row) => (row.question ? [row.question] : []));
  if (questions.length === 0) return { error: "Tidak ada soal baru untuk disimpan." };

  const records = questions.map((question) => ({ ...question, difficulty: DEFAULT_DIFFICULTY }));
  const inserted = await supabase.from("questions").insert(records);
  if (inserted.error) return { error: `Gagal menyimpan: ${inserted.error.message}` };

  revalidatePath("/admin");
  redirect(`/admin?status=draft&imported=${questions.length}`);
}
