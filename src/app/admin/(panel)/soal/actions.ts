"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_TEST_TYPE } from "@/lib/config";
import { loadImportContext } from "@/lib/questions/context";
import { questionFromForm } from "@/lib/questions/form";
import { checkQuestion } from "@/lib/questions/import";

export async function saveQuestion(
  id: string | null,
  _previous: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const supabase = await requireAdmin();
  const context = await loadImportContext(supabase);
  // Aturannya sama dengan impor, kecuali soal kembar: saat mengubah, soalnya memang sudah ada.
  const checked = checkQuestion(questionFromForm(formData), { ...context, existingBodies: new Set() });
  if (checked.question === null) return { error: checked.reason };

  if (id) {
    const { data, error } = await supabase.from("questions").update(checked.question).eq("id", id).select("id");
    if (error) return { error: `Gagal menyimpan: ${error.message}` };
    if (data.length === 0) return { error: "Soal ini sudah tidak ada." };
  } else {
    const { error } = await supabase
      .from("questions")
      .insert({ ...checked.question, test_type_code: DEFAULT_TEST_TYPE });
    if (error) return { error: `Gagal menyimpan: ${error.message}` };
  }

  revalidatePath("/admin");
  redirect("/admin");
}
