"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_TEST_TYPE } from "@/lib/config";
import { loadImportContext } from "@/lib/questions/context";
import { parseImport, type ImportResult } from "@/lib/questions/import";

export async function previewImport(text: string): Promise<ImportResult> {
  const supabase = await requireAdmin();
  return parseImport(text, await loadImportContext(supabase));
}

export async function saveImport(text: string): Promise<{ error: string }> {
  const supabase = await requireAdmin();
  // Diperiksa ulang di server; hasil pratinjau dari browser tidak dipakai.
  const { error, rows } = parseImport(text, await loadImportContext(supabase));
  if (error) return { error };

  const questions = rows.flatMap((row) =>
    row.question ? [{ ...row.question, test_type_code: DEFAULT_TEST_TYPE }] : [],
  );
  if (questions.length === 0) return { error: "Tidak ada soal baru untuk disimpan." };

  const inserted = await supabase.from("questions").insert(questions);
  if (inserted.error) return { error: `Gagal menyimpan: ${inserted.error.message}` };

  revalidatePath("/admin");
  redirect(`/admin?status=draft&imported=${questions.length}`);
}
