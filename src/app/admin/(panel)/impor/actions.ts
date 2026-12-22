"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { loadImportContext } from "@/lib/questions/context";
import { DEFAULT_DIFFICULTY, parseImport, type ImportResult } from "@/lib/questions/import";
import { imageBaseUrl } from "@/lib/questions/images";

// images: [nama berkas, nama di Storage] tiap gambar yang dipilih admin; isinya baru diunggah saat disimpan.
export async function previewImport(text: string, images: [string, string][]): Promise<ImportResult> {
  const supabase = await requireAdmin();
  const imageFiles = new Map(images.map(([name, stored]) => [name, `${imageBaseUrl()}${stored}`]));
  return parseImport(text, { ...(await loadImportContext(supabase)), imageFiles });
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
