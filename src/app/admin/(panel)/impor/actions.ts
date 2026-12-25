"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { loadImportContext } from "@/lib/questions/context";
import { DEFAULT_DIFFICULTY, parseImport, type ImportResult } from "@/lib/questions/import";
import { imageBaseUrl } from "@/lib/questions/images";
import { verifyDrafts } from "@/lib/questions/verify";

// images: [nama berkas, nama di Storage] tiap gambar yang dipilih admin; isinya baru diunggah saat disimpan.
export async function previewImport(text: string, images: [string, string][]): Promise<ImportResult> {
  const supabase = await requireAdmin();
  const imageFiles = new Map(images.map(([name, stored]) => [name, `${imageBaseUrl()}${stored}`]));
  return parseImport(text, { ...(await loadImportContext(supabase)), imageFiles });
}

// verify: soal dari impor ini langsung diverifikasi; draf lain tidak ikut.
export async function saveImport(text: string, verify = false): Promise<{ error: string }> {
  const supabase = await requireAdmin();
  // Diperiksa ulang di server; hasil pratinjau dari browser tidak dipakai.
  const { error, rows } = parseImport(text, await loadImportContext(supabase));
  if (error) return { error };

  const questions = rows.flatMap((row) => (row.question ? [row.question] : []));
  if (questions.length === 0) return { error: "Tidak ada soal baru untuk disimpan." };

  const records = questions.map((question) => ({ ...question, difficulty: DEFAULT_DIFFICULTY }));
  const inserted = await supabase.from("questions").insert(records).select("id");
  if (inserted.error) return { error: `Gagal menyimpan: ${inserted.error.message}` };

  // Database memaksa soal baru menjadi draf, jadi verifikasinya langkah terpisah.
  // Isi dari browser tidak dipercaya, termasuk tipenya.
  const outcome = verify === true ? await verifyDrafts(supabase, inserted.data.map((row) => row.id)) : null;

  revalidatePath("/admin");
  if (outcome && !outcome.error) redirect(`/admin?status=verified&verified=${outcome.count}`);
  // Soalnya sudah tersimpan walau verifikasinya gagal, jadi jangan suruh simpan ulang.
  redirect(`/admin?status=draft&imported=${questions.length}${outcome ? "&unverified=1" : ""}`);
}
