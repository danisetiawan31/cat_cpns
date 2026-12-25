"use client";

import { cn } from "cn";
import { CheckIcon, ChevronDownIcon, PencilIcon, SearchIcon, Trash2Icon } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { ExplanationText } from "@/components/quiz/explanation-box";
import { ZoomableImage } from "@/components/quiz/zoomable-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select";
import type { Tone } from "@/lib/questions/admin-list";
import type { TopicChoice } from "@/lib/questions/context";
import type { OptionInput } from "@/lib/questions/import";
import { listHref, type ListFilter } from "@/lib/questions/list";
import { groupByTestType } from "@/lib/topics";
import { StatusChip, TopicTile } from "./bits";
import { ConfirmButton } from "./confirm-button";
import { deleteQuestion, verifyListed, verifyQuestion } from "./question-actions";

export type ListedQuestion = {
  id: string;
  topicCode: string;
  topicTitle: string;
  tone: Tone;
  groupLabel: string;
  body: string;
  imageUrl: string | null;
  options: OptionInput[];
  images: number;
  answerKey: string;
  explanation: string | null;
  source: string | null;
  verified: boolean;
};

const TABS: { status: ListFilter["status"]; label: string }[] = [
  { status: "", label: "Semua" },
  { status: "draft", label: "Draf" },
  { status: "verified", label: "Terverifikasi" },
];

/** Tab status, pilihan topik, dan cari teks. */
export function Filters({
  topics,
  filter,
  counts,
}: {
  topics: TopicChoice[];
  filter: ListFilter;
  /** Jumlah per tab, mengikuti topik dan teks yang dicari. */
  counts: Record<ListFilter["status"], number>;
}) {
  const { topic, status, q } = filter;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Saring menurut status" className="flex gap-1 rounded-full bg-[#eaeef9] p-1">
        {TABS.map((tab) => (
          <Link
            key={tab.status}
            href={listHref({ ...filter, status: tab.status })}
            aria-current={status === tab.status ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm md:min-h-10",
              status === tab.status
                ? "bg-card font-bold text-blue-700 shadow-[0_2px_8px_-2px_rgb(37_99_235/0.3)]"
                : "font-medium text-slate-600 hover:text-foreground",
            )}
          >
            {tab.label}
            <span className="opacity-75">{counts[tab.status]}</span>
          </Link>
        ))}
      </nav>
      {/* key: isian ikut diperbarui saat alamat halaman berubah. */}
      <Form key={`${topic}:${status}:${q}`} action="/admin" className="flex w-full flex-wrap gap-2.5 sm:w-auto">
        <NativeSelect
          name="topic"
          aria-label="Topik"
          defaultValue={topic}
          className="w-full sm:w-52 [&_select]:rounded-full [&_select]:pl-4"
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
        >
          <NativeSelectOption value="">Semua topik</NativeSelectOption>
          {groupByTestType(topics).map((group) => (
            <NativeSelectOptGroup key={group.label} label={group.label}>
              {group.topics.map((item) => (
                <NativeSelectOption key={item.code} value={item.code}>
                  {item.code} {item.name}
                </NativeSelectOption>
              ))}
            </NativeSelectOptGroup>
          ))}
        </NativeSelect>
        <label className="flex h-11 w-full items-center gap-2 rounded-full border border-input bg-card px-4 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 sm:w-60">
          <SearchIcon className="size-4 shrink-0 text-slate-500" aria-hidden />
          <input
            type="search"
            name="q"
            defaultValue={q}
            aria-label="Cari teks soal"
            placeholder="Cari teks soal"
            className="w-full min-w-0 bg-transparent text-base outline-none md:text-sm"
          />
        </label>
        {status && <input type="hidden" name="status" value={status} />}
        {/* Tombol kirim untuk Enter dan pembaca layar. */}
        <button type="submit" className="sr-only">
          Cari
        </button>
      </Form>
    </div>
  );
}

function VerifyOneButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="rounded-full px-5">
      <CheckIcon aria-hidden="true" />
      {pending ? "Sebentar…" : "Verifikasi soal ini"}
    </Button>
  );
}

export function VerifyListedButton({ filter, ids }: { filter: ListFilter; ids: string[] }) {
  return (
    <ConfirmButton
      // Daftar draf berubah: dialog dibuat ulang dalam keadaan tertutup.
      key={ids.join(",")}
      trigger={`Verifikasi ${ids.length} yang tampil`}
      triggerVariant="outline"
      triggerClassName="rounded-full px-5"
      title={`Verifikasi ${ids.length} soal?`}
      description={`${ids.length} draf yang tampil akan langsung terlihat oleh peserta.`}
      confirmLabel={`Verifikasi ${ids.length} soal`}
      confirmVariant="default"
      action={verifyListed.bind(null, filter, ids)}
    />
  );
}

// Kepala kartu yang terbuka berwarna menurut kelompok topik.
const openHead: Record<Tone, string> = {
  twk: "group-open:bg-tint-blue/55",
  tiu: "group-open:bg-tint-lavender/55",
  tkp: "group-open:bg-tint-peach/55",
  skb: "group-open:bg-tint-sky/55",
};

function Options({ options, answerKey }: { options: OptionInput[]; answerKey: string }) {
  const pictures = options.some((option) => option.image_url);
  // Soal TKP: yang ditandai opsi berskor tertinggi, dan tiap opsi menampilkan skornya.
  const scored = options.some((option) => option.score !== undefined);

  return (
    <ol className={pictures ? "grid grid-cols-2 gap-3 sm:grid-cols-5" : "flex flex-col gap-1.5"}>
      {options.map((option, index) => {
        const letter = "ABCDE"[index];
        const isKey = scored ? option.score === 5 : letter === answerKey;
        const mark = scored ? <ScoreMark score={option.score} best={isKey} /> : isKey && <KeyMark />;
        return (
          <li
            key={letter}
            className={cn(
              "rounded-2xl border",
              pictures ? "flex flex-col items-center gap-2 p-3" : "flex items-center gap-3 px-3.5 py-2",
              isKey ? "border-ink-mint bg-tint-mint" : "border-line bg-card",
            )}
          >
            <span className={cn("flex items-center justify-between gap-2", pictures && "min-h-6 self-stretch")}>
              <span className={cn("text-sm font-bold", isKey ? "text-ink-mint" : "text-slate-600")}>{letter}</span>
              {pictures && mark}
            </span>
            {option.image_url && (
              // eslint-disable-next-line @next/next/no-img-element -- gambar dari Storage, ukurannya tidak diketahui
              <img src={option.image_url} alt={`Gambar opsi ${letter}`} loading="lazy" className="max-h-24 max-w-full" />
            )}
            {option.text && <span className={cn("text-[15px]", !pictures && "flex-1")}>{option.text}</span>}
            {!pictures && mark}
          </li>
        );
      })}
    </ol>
  );
}

function KeyMark() {
  return (
    <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-card px-2 py-0.5 text-xs font-bold whitespace-nowrap text-ink-mint">
      <CheckIcon className="size-3 stroke-3" aria-hidden />
      Kunci
    </span>
  );
}

function ScoreMark({ score, best }: { score?: number; best: boolean }) {
  return (
    <span
      className={cn(
        "ml-auto rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap tabular-nums",
        best ? "bg-card text-ink-mint" : "bg-page text-slate-600",
      )}
    >
      Skor {score}
    </span>
  );
}

export function QuestionList({ questions, filter }: { questions: ListedQuestion[]; filter: ListFilter }) {
  return (
    <ul className="flex flex-col gap-3">
      {questions.map((question) => {
        const pictures = question.images > 0 ? `, ${question.images} gambar` : "";
        return (
          <li key={question.id}>
            <details className="group overflow-hidden rounded-[22px] border border-line bg-card shadow-[0_18px_36px_-28px_rgb(37_99_235/0.3)] open:border-[#b9c9f8]">
              <summary
                className={cn(
                  "flex min-h-11 cursor-pointer list-none items-center gap-4 px-4 py-3.5 [&::-webkit-details-marker]:hidden",
                  openHead[question.tone],
                )}
              >
                <TopicTile code={question.topicCode} tone={question.tone} className="group-open:bg-card" />
                <span className="min-w-0 flex-1">
                  <span className="block group-open:hidden">
                    <span className="block text-xs font-semibold text-slate-600">
                      {question.topicTitle}
                      {pictures}
                    </span>
                    <span className="mt-0.5 block truncate text-[15px]">{question.body}</span>
                  </span>
                  <span className="hidden group-open:block">
                    <span className="block text-[15px] font-bold">{question.topicTitle}</span>
                    <span className="block text-xs text-slate-600">
                      {question.groupLabel}
                      {pictures}
                    </span>
                  </span>
                </span>
                <StatusChip verified={question.verified} />
                <ChevronDownIcon className="size-4.5 shrink-0 text-slate-600 group-open:rotate-180" aria-hidden="true" />
              </summary>

              <div className="flex flex-col gap-4 px-4 pt-4 pb-5 sm:px-5.5">
                <p className="text-[17px] whitespace-pre-wrap">{question.body}</p>
                {question.imageUrl && <ZoomableImage src={question.imageUrl} alt="Gambar soal" loading="lazy" />}
                <Options options={question.options} answerKey={question.answerKey} />
                {question.explanation && (
                  <div className="rounded-2xl border border-line bg-page px-4.5 py-3.5">
                    <p className="mb-1 text-sm font-bold">Pembahasan</p>
                    <ExplanationText text={question.explanation} compact />
                  </div>
                )}
                {question.source && <p className="text-sm text-slate-600">Sumber: {question.source}</p>}
                <div className="flex flex-wrap items-center gap-2.5">
                  {!question.verified && (
                    <form action={verifyQuestion.bind(null, question.id)}>
                      <VerifyOneButton />
                    </form>
                  )}
                  <Link
                    href={listHref(filter, `/admin/soal/${question.id}`)}
                    className={buttonVariants({ variant: "outline", className: "rounded-full px-5" })}
                  >
                    <PencilIcon aria-hidden="true" />
                    Ubah
                  </Link>
                  <div className="ml-auto">
                    <ConfirmButton
                      trigger={
                        <>
                          <Trash2Icon aria-hidden="true" />
                          Hapus
                        </>
                      }
                      triggerVariant="danger-soft"
                      triggerClassName="rounded-full px-5"
                      title="Hapus soal ini?"
                      description={`Soal ${question.topicCode} ${question.topicTitle} akan dihapus dan tidak bisa dikembalikan.`}
                      confirmLabel="Hapus soal"
                      confirmVariant="danger-soft"
                      action={deleteQuestion.bind(null, question.id)}
                    />
                  </div>
                </div>
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
