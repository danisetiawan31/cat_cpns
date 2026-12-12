import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_TEST_TYPE } from "@/lib/config";
import { listFilter, listHref } from "@/lib/questions/list";
import { Filters, QuestionList, VerifyListedButton } from "./question-list";

export const metadata: Metadata = { title: "Soal · Latihan CAT" };

const LIMIT = 200;

// Pesan setelah menyimpan satu soal; kuncinya status soal sesudah disimpan.
const SAVED_MESSAGES: Record<string, string> = {
  draft: "Soal tersimpan sebagai draf. Peserta belum melihatnya.",
  verified: "Soal tersimpan dan terverifikasi.",
  unverified: "Soal tersimpan, tetapi belum terverifikasi. Coba tombol Verifikasi.",
};

export default async function QuestionsPage({ searchParams }: PageProps<"/admin">) {
  const supabase = await requireAdmin();
  const params = await searchParams;
  const filter = listFilter(params);
  const { topic, status } = filter;
  const saved = typeof params.saved === "string" ? SAVED_MESSAGES[params.saved] : undefined;
  const imported = Number(params.imported) || 0;

  let list = supabase
    .from("questions")
    .select("id, topic_code, body, options, answer_key, explanation, source_code, source_detail, status", {
      count: "exact",
    })
    .eq("test_type_code", DEFAULT_TEST_TYPE)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(LIMIT);
  let drafts = supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("test_type_code", DEFAULT_TEST_TYPE)
    .eq("status", "draft");
  if (topic) {
    list = list.eq("topic_code", topic);
    drafts = drafts.eq("topic_code", topic);
  }
  if (status) list = list.eq("status", status);

  const [questions, draftCount, topics] = await Promise.all([
    list,
    drafts,
    supabase.from("topics").select("code, name").eq("test_type_code", DEFAULT_TEST_TYPE).order("category").order("code"),
  ]);
  const error = questions.error ?? draftCount.error ?? topics.error;
  if (error) throw new Error(`Gagal membaca soal: ${error.message}`);

  const rows = questions.data ?? [];
  const total = questions.count ?? 0;
  const draftTotal = draftCount.count ?? 0;
  const shownDrafts = rows.filter((row) => row.status === "draft").map((row) => row.id);
  const hiddenDrafts = status === "verified" ? 0 : draftTotal - shownDrafts.length;

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Soal</h1>
        <Link href={listHref(filter, "/admin/soal/baru")} className={buttonVariants({ variant: "outline" })}>
          <PlusIcon aria-hidden="true" />
          Tambah soal
        </Link>
      </div>

      {imported > 0 && (
        <p role="status" className="rounded-xl border border-primary bg-primary-soft px-4 py-3">
          {imported} soal tersimpan sebagai draf.
        </p>
      )}

      {saved && (
        <p role="status" className="rounded-xl border border-primary bg-primary-soft px-4 py-3">
          {saved}
        </p>
      )}

      <Filters topics={topics.data ?? []} topic={topic} status={status} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground">
          {total} soal{total > rows.length && `, ditampilkan ${rows.length} terbaru`}
        </p>
        {shownDrafts.length > 0 && <VerifyListedButton ids={shownDrafts} />}
      </div>
      {hiddenDrafts > 0 && (
        <p className="text-sm text-muted-foreground">
          {hiddenDrafts} draf lain belum tampil.{" "}
          {status === "draft" ? "Muncul setelah yang tampil diverifikasi." : "Pilih status Draf untuk melihatnya."}
        </p>
      )}

      {rows.length === 0 ? (
        <p>
          Belum ada soal di sini.{" "}
          <Link href="/admin/impor" className="text-primary underline">
            Impor dari file
          </Link>
          .
        </p>
      ) : (
        <QuestionList
          filter={filter}
          questions={rows.map((row) => ({
            id: row.id,
            topicCode: row.topic_code,
            body: row.body,
            options: (row.options as { text: string }[]).map((option) => option.text),
            answerKey: row.answer_key,
            explanation: row.explanation,
            source: [row.source_code, row.source_detail].filter(Boolean).join(", ") || null,
            verified: row.status === "verified",
          }))}
        />
      )}
    </>
  );
}
