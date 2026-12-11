"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_TEST_TYPE } from "@/lib/config";

export async function verifyQuestion(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("questions").update({ status: "verified" }).eq("id", id);
  if (error) throw new Error(`Gagal memverifikasi: ${error.message}`);
  refresh();
}

export async function verifyAll(topic: string | null) {
  const supabase = await requireAdmin();
  let query = supabase
    .from("questions")
    .update({ status: "verified" })
    .eq("test_type_code", DEFAULT_TEST_TYPE)
    .eq("status", "draft");
  if (topic) query = query.eq("topic_code", topic);
  const { error } = await query;
  if (error) throw new Error(`Gagal memverifikasi: ${error.message}`);
  refresh();
}

export async function deleteQuestion(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("questions").delete().eq("id", id);
  if (error) throw new Error(`Gagal menghapus: ${error.message}`);
  refresh();
}
