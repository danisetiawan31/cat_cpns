import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listFilter } from "@/lib/questions/list";
import { loadChoices } from "../load-choices";
import { QuestionForm } from "../question-form";

export const metadata: Metadata = { title: "Tambah Soal · Latihan CAT" };

export default async function NewQuestionPage({ searchParams }: PageProps<"/admin/soal/baru">) {
  const supabase = await requireAdmin();
  const filter = listFilter(await searchParams);

  return (
    <>
      <h1 className="text-2xl font-bold">Tambah soal</h1>
      <QuestionForm id={null} question={null} verified={false} filter={filter} {...await loadChoices(supabase)} />
    </>
  );
}
