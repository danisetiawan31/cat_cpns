"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/practice/select";
import { listFilter, listHref, type ListFilter } from "@/lib/questions/list";

export async function verifyQuestion(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("questions").update({ status: "verified" }).eq("id", id);
  if (error) throw new Error(`Gagal memverifikasi: ${error.message}`);
  refresh();
}

// Hanya draf yang sedang tampil di daftar, supaya tidak ada yang lolos tanpa terlihat.
export async function verifyListed(back: ListFilter, ids: string[]) {
  const supabase = await requireAdmin();
  // Isi dari browser tidak dipercaya, termasuk tipenya.
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string" && isUuid(id))) return;

  // Dicicil, supaya alamat permintaan ke database tidak terlalu panjang.
  let count = 0;
  for (let from = 0; from < ids.length; from += 100) {
    const { data, error } = await supabase
      .from("questions")
      .update({ status: "verified" })
      .eq("status", "draft")
      .in("id", ids.slice(from, from + 100))
      .select("id");
    if (error) throw new Error(`Gagal memverifikasi: ${error.message}`);
    count += data.length;
  }
  revalidatePath("/admin");
  redirect(listHref(listFilter(back), "/admin", { verified: String(count) }));
}

export async function deleteQuestion(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("questions").delete().eq("id", id);
  if (error) throw new Error(`Gagal menghapus: ${error.message}`);
  refresh();
}
