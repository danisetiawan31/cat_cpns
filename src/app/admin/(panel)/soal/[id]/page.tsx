import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { topicGroup } from "@/lib/questions/admin-list";
import type { QuestionInput } from "@/lib/questions/import";
import { listFilter } from "@/lib/questions/list";
import { StatusChip, TopicTile } from "../../bits";
import { FormHeader } from "../form-header";
import { loadChoices } from "../load-choices";
import { QuestionForm } from "../question-form";

export const metadata: Metadata = { title: "Ubah Soal · Latihan CAT" };

export default async function EditQuestionPage({ params, searchParams }: PageProps<"/admin/soal/[id]">) {
  const supabase = await requireAdmin();
  const { id } = await params;
  const filter = listFilter(await searchParams);
  const { data, error } = await supabase
    .from("questions")
    .select("topic_code, body, image_url, options, answer_key, explanation, source_code, source_detail, status")
    .eq("id", id)
    .maybeSingle();
  // 22P02: alamatnya bukan id yang benar.
  if (error && error.code !== "22P02") throw new Error(`Gagal membaca soal: ${error.message}`);
  if (!data) notFound();

  const { status, ...question } = data;
  const choices = await loadChoices(supabase);
  const topic = choices.topics.find((item) => item.code === data.topic_code);

  return (
    <>
      <FormHeader filter={filter} title="Ubah soal">
        {topic && <TopicTile code={topic.code} tone={topicGroup(topic).tone} />}
        <StatusChip verified={status === "verified"} />
      </FormHeader>
      <QuestionForm
        // Isi berubah di database: form dibuat ulang dengan isi terbaru.
        key={JSON.stringify(data)}
        id={id}
        question={question as QuestionInput}
        verified={status === "verified"}
        filter={filter}
        {...choices}
      />
    </>
  );
}
