import { cn } from "cn";
import { CheckIcon, ClockIcon, LayoutGridIcon, ListIcon, PlusIcon, UploadIcon, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { imageCount, topicGroup } from "@/lib/questions/admin-list";
import { loadFilledTopics, loadTopicChoices } from "@/lib/questions/context";
import type { OptionInput } from "@/lib/questions/import";
import { listFilter, listHref, searchPattern } from "@/lib/questions/list";
import { getTopicInfo } from "@/lib/topics";
import { Filters, QuestionList, VerifyListedButton } from "./question-list";

export const metadata: Metadata = { title: "Bank Soal · Latihan CAT" };

const LIMIT = 200;

// Pesan setelah menyimpan satu soal; kuncinya status soal sesudah disimpan.
const SAVED_MESSAGES: Record<string, string> = {
  draft: "Soal tersimpan sebagai draf. Peserta belum melihatnya.",
  verified: "Soal tersimpan dan terverifikasi.",
  unverified: "Soal tersimpan, tetapi belum terverifikasi. Coba tombol Verifikasi.",
};

function Stat({ icon: Icon, value, label, className }: { icon: LucideIcon; value: number; label: string; className: string }) {
  return (
    <div className={cn("flex items-center gap-3.5 rounded-[20px] px-4.5 py-4", className)}>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card" aria-hidden>
        <Icon className="size-5" />
      </span>
      <p className="min-w-0">
        <span className="block text-[26px] leading-tight font-bold">{value}</span>
        <span className="block text-[13px] text-slate-600">{label}</span>
      </p>
    </div>
  );
}

function Notice({ text, warn }: { text: string; warn?: boolean }) {
  return (
    <p
      role="status"
      className={cn(
        "flex items-center gap-3 rounded-[18px] px-4 py-3.5 text-sm font-semibold",
        warn ? "bg-tint-butter text-ink-butter" : "bg-tint-mint text-ink-mint",
      )}
    >
      {!warn && <CheckIcon className="size-4.5 shrink-0 stroke-3" aria-hidden />}
      {text}
    </p>
  );
}

export default async function QuestionsPage({ searchParams }: PageProps<"/admin">) {
  const supabase = await requireAdmin();
  const params = await searchParams;
  const filter = listFilter(params);
  const { topic, status, q } = filter;
  const saved = typeof params.saved === "string" ? params.saved : "";
  const imported = Number(params.imported) || 0;
  const verifiedNow = Number(params.verified) || 0;

  let list = supabase
    .from("questions")
    .select("id, topic_code, body, image_url, options, answer_key, explanation, source_code, source_detail, status")
    .order("created_at", { ascending: false })
    .order("id")
    .limit(LIMIT);
  if (topic) list = list.eq("topic_code", topic);
  if (status) list = list.eq("status", status);
  if (q) list = list.ilike("body", searchPattern(q));

  // Jumlah soal; `scoped` mengikuti topik dan teks yang dicari, selain itu seluruh bank.
  const countQuestions = (scoped: boolean, draftOnly: boolean) => {
    let query = supabase.from("questions").select("id", { count: "exact", head: true });
    if (draftOnly) query = query.eq("status", "draft");
    if (scoped && topic) query = query.eq("topic_code", topic);
    if (scoped && q) query = query.ilike("body", searchPattern(q));
    return query;
  };

  const [questions, found, foundDrafts, bank, bankDrafts, filled, topics] = await Promise.all([
    list,
    countQuestions(true, false),
    countQuestions(true, true),
    countQuestions(false, false),
    countQuestions(false, true),
    loadFilledTopics(supabase),
    loadTopicChoices(supabase),
  ]);
  const error = questions.error ?? found.error ?? foundDrafts.error ?? bank.error ?? bankDrafts.error;
  if (error) throw new Error(`Gagal membaca soal: ${error.message}`);

  const counts = {
    "": found.count ?? 0,
    draft: foundDrafts.count ?? 0,
    verified: (found.count ?? 0) - (foundDrafts.count ?? 0),
  };
  const total = counts[status];
  const rows = questions.data ?? [];
  const shownDrafts = rows.filter((row) => row.status === "draft").map((row) => row.id);
  const hiddenDrafts = status === "verified" ? 0 : counts.draft - shownDrafts.length;
  const topicByCode = new Map(topics.map((item) => [item.code, item]));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight">Bank soal</h1>
          <p className="text-[15px] text-slate-600">Periksa, ubah, dan verifikasi soal sebelum dilihat peserta.</p>
        </div>
        <div className="flex gap-2.5">
          <Link href="/admin/impor" className={buttonVariants({ variant: "outline", className: "rounded-full px-5" })}>
            <UploadIcon aria-hidden="true" />
            Impor soal
          </Link>
          <Link href={listHref(filter, "/admin/soal/baru")} className={buttonVariants({ variant: "tonal", className: "rounded-full px-5" })}>
            <PlusIcon aria-hidden="true" />
            Tambah soal
          </Link>
        </div>
      </div>

      {imported > 0 &&
        (params.unverified ? (
          <Notice text={`${imported} soal tersimpan sebagai draf, tetapi belum terverifikasi.`} warn />
        ) : (
          <Notice text={`${imported} soal tersimpan sebagai draf.`} />
        ))}
      {verifiedNow > 0 && <Notice text={`${verifiedNow} soal terverifikasi. Peserta sudah bisa melihatnya.`} />}
      {Object.hasOwn(SAVED_MESSAGES, saved) && <Notice text={SAVED_MESSAGES[saved]} warn={saved !== "verified"} />}

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat icon={ListIcon} value={bank.count ?? 0} label="soal tersimpan" className="bg-tint-blue text-ink-blue" />
        <Stat icon={CheckIcon} value={(bank.count ?? 0) - (bankDrafts.count ?? 0)} label="terverifikasi" className="bg-tint-mint text-ink-mint" />
        <Stat icon={ClockIcon} value={bankDrafts.count ?? 0} label="draf menunggu" className="bg-tint-butter text-ink-butter" />
        <Stat icon={LayoutGridIcon} value={filled} label={`dari ${topics.length} topik terisi`} className="bg-tint-lavender text-ink-lavender" />
      </div>

      <Filters topics={topics} filter={filter} counts={counts} />

      {shownDrafts.length > 0 && (
        <div className="flex flex-wrap items-center gap-3.5 rounded-[18px] border border-[#f2e4a8] bg-[#fdf7df] py-3 pr-3.5 pl-4.5">
          <p className="min-w-52 flex-1 text-sm text-ink-butter">
            <b>{shownDrafts.length} draf ada di daftar ini.</b> Buka tiap soal untuk memeriksanya, lalu verifikasi sekaligus.
          </p>
          <VerifyListedButton filter={filter} ids={shownDrafts} />
        </div>
      )}
      {hiddenDrafts > 0 && (
        <p className="text-sm text-slate-600">
          {hiddenDrafts} draf lain belum tampil.{" "}
          {status === "draft" ? "Muncul setelah yang tampil diverifikasi." : "Buka tab Draf untuk melihatnya."}
        </p>
      )}

      {rows.length === 0 ? (
        topic || status || q ? (
          <p>
            Tidak ada soal yang cocok.{" "}
            <Link href="/admin" className="text-blue-700 underline">
              Hapus filter
            </Link>
            .
          </p>
        ) : (
          <p>
            Belum ada soal di sini.{" "}
            <Link href="/admin/impor" className="text-blue-700 underline">
              Impor dari file
            </Link>
            .
          </p>
        )
      ) : (
        <>
          <QuestionList
            filter={filter}
            questions={rows.map((row) => {
              const item = topicByCode.get(row.topic_code);
              const group = topicGroup(item ?? { test_type_code: "skb", section_code: null });
              const options = (row.options as OptionInput[]).map((option) => ({ ...option, text: option.text ?? "" }));
              return {
                id: row.id,
                topicCode: row.topic_code,
                topicTitle: getTopicInfo(row.topic_code, item?.name ?? row.topic_code).title,
                tone: group.tone,
                groupLabel: group.label,
                body: row.body,
                imageUrl: row.image_url,
                options,
                images: imageCount(row.image_url, options),
                answerKey: row.answer_key,
                explanation: row.explanation,
                source: [row.source_code, row.source_detail].filter(Boolean).join(", ") || null,
                verified: row.status === "verified",
              };
            })}
          />
          <p className="text-center text-[13px] text-slate-600">
            {total > rows.length ? `${total} soal, ditampilkan ${rows.length} terbaru` : `Menampilkan ${rows.length} soal, terbaru di atas`}
          </p>
        </>
      )}
    </>
  );
}
