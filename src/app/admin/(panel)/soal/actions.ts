"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { loadImportContext } from "@/lib/questions/context";
import { questionFromForm } from "@/lib/questions/form";
import { checkQuestion, DEFAULT_DIFFICULTY, duplicateKey, type OptionInput } from "@/lib/questions/import";
import { listFilter, listHref, type ListFilter } from "@/lib/questions/list";

export async function saveQuestion(
  id: string | null,
  back: ListFilter,
  _previous: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const supabase = await requireAdmin();
  const context = await loadImportContext(supabase);
  if (id) {
    // Isi lamanya sendiri bukan soal kembar.
    const { data, error } = await supabase.from("questions").select("body, image_url, options").eq("id", id).maybeSingle();
    if (error) return { error: `Gagal membaca soal: ${error.message}` };
    if (!data) return { error: "Soal ini sudah tidak ada." };
    context.existing.delete(duplicateKey(data.body, data.image_url, data.options as OptionInput[]));
  }
  const checked = checkQuestion(questionFromForm(formData), context);
  if (checked.question === null) return { error: checked.reason };

  const { data, error } = id
    ? await supabase.from("questions").update(checked.question).eq("id", id).select("id, status")
    : await supabase.from("questions").insert({ ...checked.question, difficulty: DEFAULT_DIFFICULTY }).select("id, status");
  if (error) return { error: `Gagal menyimpan: ${error.message}` };
  const row = data[0];
  if (!row) return { error: "Soal ini sudah tidak ada." };

  let status: string = row.status;
  if (formData.get("intent") === "verify" && status !== "verified") {
    // Terpisah dari penyimpanan: database mengembalikan soal yang isinya berubah ke draf.
    const verify = await supabase.from("questions").update({ status: "verified" }).eq("id", row.id);
    if (verify.error) console.error(verify.error);
    status = verify.error ? "unverified" : "verified";
  }

  revalidatePath("/admin");
  redirect(listHref(listFilter(back), "/admin", { saved: status }));
}
