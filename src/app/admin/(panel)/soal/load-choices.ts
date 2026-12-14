import type { createClient } from "@/lib/supabase/server";
import type { Choices } from "./question-form";

export async function loadChoices(supabase: Awaited<ReturnType<typeof createClient>>): Promise<Choices> {
  const [topics, sources] = await Promise.all([
    supabase.from("topics").select("code, name, test_type_code").order("category").order("code"),
    supabase.from("sources").select("code, name"),
  ]);
  const error = topics.error ?? sources.error;
  if (error) throw new Error(`Gagal membaca pilihan: ${error.message}`);

  return {
    topics: topics.data ?? [],
    // S2 sebelum S10.
    sources: (sources.data ?? []).sort((a, b) => a.code.localeCompare(b.code, "id", { numeric: true })),
  };
}
