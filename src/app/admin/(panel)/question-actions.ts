"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/practice/select";

export async function verifyQuestion(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("questions").update({ status: "verified" }).eq("id", id);
  if (error) throw new Error(`Gagal memverifikasi: ${error.message}`);
  refresh();
}

// Hanya draf yang sedang tampil di daftar, supaya tidak ada yang lolos tanpa terlihat.
export async function verifyListed(ids: string[]) {
  const supabase = await requireAdmin();
  // Isi dari browser tidak dipercaya, termasuk tipenya.
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string" && isUuid(id))) return;

  // Dicicil, supaya alamat permintaan ke database tidak terlalu panjang.
  for (let from = 0; from < ids.length; from += 100) {
    const { error } = await supabase
      .from("questions")
      .update({ status: "verified" })
      .eq("status", "draft")
      .in("id", ids.slice(from, from + 100));
    if (error) throw new Error(`Gagal memverifikasi: ${error.message}`);
  }
  refresh();
}

export async function deleteQuestion(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("questions").delete().eq("id", id);
  if (error) throw new Error(`Gagal menghapus: ${error.message}`);
  refresh();
}
