import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { loadChoices } from "../load-choices";
import { QuestionForm } from "../question-form";

export const metadata: Metadata = { title: "Tambah Soal · Latihan CAT" };

export default async function NewQuestionPage() {
  const supabase = await requireAdmin();

  return (
    <>
      <h1 className="text-2xl font-bold">Tambah soal</h1>
      <QuestionForm id={null} question={null} verified={false} {...await loadChoices(supabase)} />
    </>
  );
}
