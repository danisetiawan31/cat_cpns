import type { TestTypeCode } from "@/lib/config";
import type { createClient } from "@/lib/supabase/server";
import type { ImportContext } from "./import";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Data pembanding untuk memeriksa soal: kode yang dikenal dan soal yang sudah ada.
export async function loadImportContext(supabase: Supabase): Promise<ImportContext> {
  const [topics, sources] = await Promise.all([
    supabase.from("topics").select("code, test_type_code"),
    supabase.from("sources").select("code"),
  ]);
  if (topics.error) throw new Error(`Gagal membaca topik: ${topics.error.message}`);
  if (sources.error) throw new Error(`Gagal membaca sumber: ${sources.error.message}`);

  // Database membatasi jumlah baris per permintaan, jadi diambil bertahap.
  const existingBodies = new Set<string>();
  for (let from = 0; ; ) {
    const { data, error } = await supabase
      .from("questions")
      .select("body")
      .order("id")
      .range(from, from + 999);
    if (error) throw new Error(`Gagal membaca soal: ${error.message}`);
    if (data.length === 0) break;
    data.forEach((row) => existingBodies.add(row.body.trim()));
    from += data.length;
  }

  return {
    topics: new Map(topics.data.map((row) => [row.code, row.test_type_code as TestTypeCode])),
    sourceCodes: new Set(sources.data.map((row) => row.code)),
    existingBodies,
  };
}
