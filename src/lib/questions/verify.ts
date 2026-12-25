import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Memverifikasi draf menurut id-nya saja; soal lain tidak tersentuh. */
export async function verifyDrafts(supabase: Supabase, ids: string[]): Promise<{ count: number; error: string | null }> {
  // Dicicil, supaya alamat permintaan ke database tidak terlalu panjang.
  let count = 0;
  for (let from = 0; from < ids.length; from += 100) {
    const { data, error } = await supabase
      .from("questions")
      .update({ status: "verified" })
      .eq("status", "draft")
      .in("id", ids.slice(from, from + 100))
      .select("id");
    if (error) return { count, error: error.message };
    count += data.length;
  }
  return { count, error: null };
}
