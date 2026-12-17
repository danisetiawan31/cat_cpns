import { loadTopicChoices } from "@/lib/questions/context";
import type { createClient } from "@/lib/supabase/server";
import type { Choices } from "./question-form";

export async function loadChoices(supabase: Awaited<ReturnType<typeof createClient>>): Promise<Choices> {
  const [topics, sources] = await Promise.all([loadTopicChoices(supabase), supabase.from("sources").select("code, name")]);
  if (sources.error) throw new Error(`Gagal membaca pilihan: ${sources.error.message}`);

  return {
    topics,
    // S2 sebelum S10.
    sources: (sources.data ?? []).sort((a, b) => a.code.localeCompare(b.code, "id", { numeric: true })),
  };
}
