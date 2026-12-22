import type { TestTypeCode } from "@/lib/config";
import type { createClient } from "@/lib/supabase/server";
import { imageBaseUrl } from "./images";
import { duplicateKey, type ImportContext, type OptionInput } from "./import";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type TopicChoice = { code: string; name: string; test_type_code: string; section_code: string | null; closed: boolean };

/**
 * Semua topik untuk pilihan di admin, urut menurut subtes lalu kode. `closed` berarti soalnya belum
 * bisa diisi: subtesnya dinilai per opsi (TKP), bukan satu kunci.
 */
export async function loadTopicChoices(supabase: Supabase): Promise<TopicChoice[]> {
  const { data, error } = await supabase
    .from("topics")
    .select("code, name, test_type_code, section_code, sections(scoring, position)")
    .order("sections(position)")
    .order("category")
    .order("code");
  if (error) throw new Error(`Gagal membaca topik: ${error.message}`);

  return data.map(({ sections, ...topic }) => ({ ...topic, closed: sections?.scoring === "points" }));
}

/** Jumlah topik yang sudah punya soal terverifikasi. */
export async function loadFilledTopics(supabase: Supabase): Promise<number> {
  const codes = new Set<string>();
  // Bertahap, karena database membatasi jumlah baris per permintaan.
  for (let from = 0; ; ) {
    const { data, error } = await supabase
      .from("questions")
      .select("topic_code")
      .eq("status", "verified")
      .order("id")
      .range(from, from + 999);
    if (error) throw new Error(`Gagal membaca topik terisi: ${error.message}`);
    if (data.length === 0) break;
    data.forEach((row) => codes.add(row.topic_code));
    from += data.length;
  }
  return codes.size;
}

// Data pembanding untuk memeriksa soal: kode yang dikenal dan soal yang sudah ada.
export async function loadImportContext(supabase: Supabase): Promise<ImportContext> {
  const [topics, sources] = await Promise.all([
    loadTopicChoices(supabase),
    supabase.from("sources").select("code"),
  ]);
  if (sources.error) throw new Error(`Gagal membaca sumber: ${sources.error.message}`);

  // Database membatasi jumlah baris per permintaan, jadi diambil bertahap.
  const existing = new Set<string>();
  for (let from = 0; ; ) {
    const { data, error } = await supabase
      .from("questions")
      .select("body, image_url, options")
      .order("id")
      .range(from, from + 999);
    if (error) throw new Error(`Gagal membaca soal: ${error.message}`);
    if (data.length === 0) break;
    data.forEach((row) => existing.add(duplicateKey(row.body, row.image_url, row.options as OptionInput[])));
    from += data.length;
  }

  return {
    topics: new Map(topics.map((row) => [row.code, row.test_type_code as TestTypeCode])),
    closedTopics: new Set(topics.filter((row) => row.closed).map((row) => row.code)),
    sourceCodes: new Set(sources.data.map((row) => row.code)),
    existing,
    imageBase: imageBaseUrl(),
    imageFiles: new Map(),
  };
}
