"use client";

import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select";
import { listHref, type ListFilter } from "@/lib/questions/list";
import { groupByTestType } from "@/lib/topics";
import { deleteQuestion, verifyListed, verifyQuestion } from "./question-actions";

export type ListedQuestion = {
  id: string;
  topicCode: string;
  body: string;
  options: string[];
  answerKey: string;
  explanation: string | null;
  source: string | null;
  verified: boolean;
};

type Topic = { code: string; name: string; test_type_code: string };

export function Filters({ topics, topic, status }: { topics: Topic[]; topic: string; status: string }) {
  return (
    // key: isian pilihan ikut diperbarui saat alamat halaman berubah.
    <Form key={`${topic}:${status}`} action="/admin" className="flex flex-wrap gap-3">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Label htmlFor="topic">Topik</Label>
        <NativeSelect
          id="topic"
          name="topic"
          defaultValue={topic}
          className="w-full"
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
      </div>
      <div className="flex w-full flex-col gap-2 sm:w-55">
        <Label htmlFor="status">Status</Label>
        <NativeSelect
          id="status"
          name="status"
          className="w-full"
          defaultValue={status}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
        >
          <NativeSelectOption value="">Semua</NativeSelectOption>
          <NativeSelectOption value="draft">Draf</NativeSelectOption>
          <NativeSelectOption value="verified">Terverifikasi</NativeSelectOption>
        </NativeSelect>
      </div>
    </Form>
  );
}

function SubmitButton({ children, variant }: { children: ReactNode; variant?: "outline" | "destructive" }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending}>
      {pending ? "Sebentar…" : children}
    </Button>
  );
}

// preventDefault di onSubmit membatalkan action bila admin memilih "Batal".
function confirmFirst(message: string) {
  return (event: { preventDefault(): void }) => {
    if (!window.confirm(message)) event.preventDefault();
  };
}

export function VerifyListedButton({ ids }: { ids: string[] }) {
  return (
    <form
      action={verifyListed.bind(null, ids)}
      onSubmit={confirmFirst(`Tandai ${ids.length} soal draf yang tampil di daftar ini sebagai terverifikasi?`)}
    >
      <SubmitButton>Verifikasi yang tampil ({ids.length})</SubmitButton>
    </form>
  );
}

function StatusBadge({ verified }: { verified: boolean }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-xs font-bold",
        verified ? "bg-success-soft text-success" : "bg-warm-soft text-warm-foreground",
      )}
    >
      {verified ? "✓ Terverifikasi" : "Draf"}
    </span>
  );
}

export function QuestionList({ questions, filter }: { questions: ListedQuestion[]; filter: ListFilter }) {
  return (
    <ul className="flex flex-col gap-3">
      {questions.map((question) => (
        <li key={question.id} className="rounded-xl border bg-card has-[details[open]]:border-primary">
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-4 rounded-xl px-4 py-3.5 [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground">{question.topicCode}</span>
                  <StatusBadge verified={question.verified} />
                </span>
                <span className="line-clamp-2 group-open:hidden">{question.body}</span>
              </span>
              <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="flex flex-col gap-3 px-4 pb-4">
              <p className="text-lg font-semibold whitespace-pre-wrap">{question.body}</p>
              <ol className="flex flex-col gap-0.5">
                {question.options.map((option, index) => {
                  const letter = "ABCDE"[index];
                  const isKey = letter === question.answerKey;
                  return (
                    <li key={letter} className={cn("flex gap-2.5 rounded-lg px-3 py-1.5", isKey && "bg-success-soft font-semibold")}>
                      <span className={cn("font-bold", isKey ? "text-success" : "text-muted-foreground")}>{letter}.</span>
                      <span className="flex-1">{option}</span>
                      {isKey && <span className="self-center text-xs font-bold whitespace-nowrap text-success">✓ Kunci</span>}
                    </li>
                  );
                })}
              </ol>
              {question.explanation && (
                <p className="whitespace-pre-wrap">
                  <span className="font-medium">Pembahasan:</span> {question.explanation}
                </p>
              )}
              {question.source && <p className="text-sm text-muted-foreground">Sumber: {question.source}</p>}
              <div className="flex flex-wrap gap-2 border-t pt-3">
                {!question.verified && (
                  <form action={verifyQuestion.bind(null, question.id)}>
                    <SubmitButton>Verifikasi</SubmitButton>
                  </form>
                )}
                <Link href={listHref(filter, `/admin/soal/${question.id}`)} className={buttonVariants({ variant: "outline" })}>
                  Ubah
                </Link>
                <form
                  className="ml-auto"
                  action={deleteQuestion.bind(null, question.id)}
                  onSubmit={confirmFirst("Hapus soal ini? Tidak bisa dikembalikan.")}
                >
                  <SubmitButton variant="destructive">Hapus</SubmitButton>
                </form>
              </div>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
