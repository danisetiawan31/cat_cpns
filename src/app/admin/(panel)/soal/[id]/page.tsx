import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { QuestionInput } from "@/lib/questions/import";
import { listFilter } from "@/lib/questions/list";
import { loadChoices } from "../load-choices";
import { QuestionForm } from "../question-form";

export const metadata: Metadata = { title: "Ubah Soal · Latihan CAT" };

export default async function EditQuestionPage({ params, searchParams }: PageProps<"/admin/soal/[id]">) {
  const supabase = await requireAdmin();
  const { id } = await params;
  const filter = listFilter(await searchParams);
  const { data, error } = await supabase
    .from("questions")
    .select("topic_code, difficulty, body, options, answer_key, explanation, source_code, source_detail, status")
    .eq("id", id)
    .maybeSingle();
  // 22P02: alamatnya bukan id yang benar.
  if (error && error.code !== "22P02") throw new Error(`Gagal membaca soal: ${error.message}`);
  if (!data) notFound();

  const { status, ...question } = data;

  return (
    <>
      <h1 className="text-2xl font-bold">Ubah soal</h1>
      <QuestionForm
        // Isi berubah di database: form dibuat ulang dengan isi terbaru.
        key={JSON.stringify(data)}
        id={id}
        question={question as QuestionInput}
        verified={status === "verified"}
        filter={filter}
        {...await loadChoices(supabase)}
      />
    </>
  );
}
