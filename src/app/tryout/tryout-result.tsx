"use client";

import { cn } from "cn";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import {
  byPointsLost,
  doubtSummary,
  grade,
  timeUsedLabel,
  type Attempt,
  type ReviewFilter,
  type TopicResult,
} from "@/lib/tryout/attempt";
import { scoreChange } from "@/lib/tryout/history";
import { gradeTryout } from "./actions";
import { saveAttempt, updateAttempt } from "./attempt-store";
import { BrandPage, panelClass } from "./brand-page";
import { recordScore, useHistory } from "./history-store";
import { showHash } from "./use-hash";

type Props = { attempt: Attempt; onReview: (filter: ReviewFilter, index?: number) => void };

function changeText(change: number) {
  if (change === 0) return "Nilainya sama dengan tryout sebelumnya.";
  return `${change > 0 ? "Naik" : "Turun"} ${Math.abs(change)} poin dari tryout sebelumnya.`;
}

function timeText(attempt: Attempt) {
  const total = attempt.paper.durationSeconds / 60;
  if (attempt.finishedAt === attempt.endsAt) return `Waktu habis setelah ${total} menit.`;
  const used = timeUsedLabel(attempt);
  return used.startsWith("kurang")
    ? `Selesai dalam ${used}.`
    : `Selesai dalam ${used.replace(" menit", "")} dari ${total} menit.`;
}

export function TryoutResult({ attempt, onReview }: Props) {
  const [failure, setFailure] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [discarding, setDiscarding] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const history = useHistory();
  const graded = attempt.results !== null;

  const readRequest = useEffectEvent(() => ({
    endsAt: attempt.endsAt,
    ids: attempt.paper.questions.map((question) => question.id),
  }));

  // Kunci diminta ke server; jawaban sudah terkunci dan tersimpan di browser.
  useEffect(() => {
    if (graded) return;
    const { endsAt, ids } = readRequest();
    gradeTryout(ids).then(
      (response) => {
        if (!response.ok) return setFailure(response.message);
        updateAttempt((latest) =>
          latest.endsAt === endsAt && !latest.results ? { ...latest, results: response.results } : latest,
        );
      },
      () => setFailure("Koneksi terputus."),
    );
  }, [graded, tries]);

  const record = useEffectEvent(() => recordScore(attempt));
  useEffect(() => {
    if (graded) record();
  }, [graded]);

  function retry() {
    setFailure(null);
    setTries((count) => count + 1);
  }

  // Jalan keluar bila penilaian gagal terus, supaya tryout baru tetap bisa dimulai.
  function discard() {
    setDiscarding(false);
    saveAttempt(null);
    showHash("", "replace");
  }

  // Kirim ulang sendiri begitu internet tersambung lagi.
  const onOnline = useEffectEvent(retry);
  useEffect(() => {
    const listener = () => onOnline();
    window.addEventListener("online", listener);
    return () => window.removeEventListener("online", listener);
  }, []);

  // Pembaca layar dan keyboard langsung berada di hasil.
  useEffect(() => heading.current?.focus(), [graded]);

  if (!graded) {
    return (
      <BrandPage>
        <div className={cn(panelClass, "mx-auto flex w-full max-w-md flex-col gap-3 text-center")}>
          <h1 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
            {attempt.finishedAt === attempt.endsAt ? "Waktu habis" : "Tryout selesai"}
          </h1>
          {failure ? (
            <>
              <p role="alert" className="text-muted-foreground">
                {failure} Jawabanmu tersimpan.
              </p>
              <Button onClick={retry}>Kirim ulang</Button>
              <Link href="/" className={buttonVariants({ variant: "ghost" })}>
                Ke beranda
              </Link>
              <Button variant="ghost" className="text-destructive" onClick={() => setDiscarding(true)}>
                Buang tryout ini
              </Button>
              <Dialog open={discarding} onOpenChange={setDiscarding}>
                <DialogContent showCloseButton={false}>
                  <DialogTitle>Buang tryout ini?</DialogTitle>
                  <DialogDescription>
                    Jawabanmu dihapus dan tidak bisa dikembalikan. Setelah itu kamu bisa mulai tryout baru.
                  </DialogDescription>
                  <DialogFooter>
                    <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
                    <Button variant="destructive" onClick={discard}>
                      Ya, buang
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          ) : (
            <p role="status" className="text-muted-foreground">
              Menghitung nilai...
            </p>
          )}
        </div>
      </BrandPage>
    );
  }

  const result = grade(attempt);
  const withdrawn = attempt.paper.questions.length - (result.correct + result.wrong + result.empty);
  const missed = result.wrong + result.empty;
  const change = scoreChange(history, { endsAt: attempt.endsAt, score: result.score, maxScore: result.maxScore });
  const doubts = doubtSummary(attempt);
  const counts = [
    { label: "benar", value: result.correct, swatch: "bg-success" },
    { label: "salah", value: result.wrong, swatch: "bg-destructive" },
    { label: "kosong", value: result.empty, swatch: "bg-slate-300" },
  ];

  return (
    <BrandPage>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 ref={heading} tabIndex={-1} className="flex items-baseline gap-2 outline-none">
            <span className="text-[34px] font-extrabold tabular-nums">Nilai {result.score}</span>
            <span className="text-base text-muted-foreground">dari {result.maxScore}</span>
          </h1>
          <p className="text-[15px] text-slate-700">
            {change !== null && `${changeText(change)} `}
            {timeText(attempt)}
          </p>
        </div>
        <div className="flex gap-2.5">
          <Button variant="outline" onClick={() => showHash("")} className="max-md:flex-1 md:h-10">
            Tryout lagi
          </Button>
          <Button
            onClick={() => onReview(missed > 0 ? "missed" : "all")}
            className="min-w-36 max-md:flex-1 md:h-10"
          >
            {missed > 0 ? `Bahas ${missed} soal` : "Lihat pembahasan"}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <SplitBar {...result} className="h-2.5" />
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm">
          <ul className="flex gap-5">
            {counts.map((item) => (
              <li key={item.label} className="flex items-center gap-1.5">
                <span className={cn("size-2.5 rounded-full", item.swatch)} aria-hidden />
                <span className="font-bold tabular-nums">{item.value}</span> {item.label}
              </li>
            ))}
          </ul>
          {doubts.total > 0 && (
            <p className="text-muted-foreground">
              Dari {doubts.total} soal yang kamu tandai ragu-ragu, {doubts.correct} ternyata benar.
            </p>
          )}
        </div>
        {withdrawn > 0 && (
          <p className="text-sm text-muted-foreground">{withdrawn} soal sudah ditarik, jadi tidak dihitung.</p>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.375rem]">
        <section className={panelClass}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="text-[15px] font-bold">Hasil per topik</h2>
            <p className="text-xs text-muted-foreground">Urut dari poin yang paling banyak hilang</p>
          </div>
          <TopicTable topics={byPointsLost(result.topics)} correctScore={attempt.paper.correctScore} />
        </section>

        <section className={panelClass}>
          <h2 className="text-[15px] font-bold">Peta jawaban</h2>
          <p className="mt-1 text-sm text-muted-foreground">Klik nomor untuk membaca pembahasannya.</p>
          <AnswerMap attempt={attempt} onSelect={(index) => onReview("all", index)} />
        </section>
      </div>
    </BrandPage>
  );
}

type Split = { correct: number; wrong: number; empty: number };

// Angkanya selalu ditulis di dekatnya, jadi batang ini tidak dibacakan.
function SplitBar({ correct, wrong, empty, className }: Split & { className?: string }) {
  return (
    <span className={cn("flex overflow-hidden rounded-full bg-slate-200", className)} aria-hidden>
      <span className="bg-success" style={{ flexGrow: correct }} />
      <span className="bg-destructive" style={{ flexGrow: wrong }} />
      <span style={{ flexGrow: empty }} />
    </span>
  );
}

function Count({ value, className }: { value: number; className?: string }) {
  return (
    <td className={cn("text-right tabular-nums", value === 0 ? "text-muted-foreground" : className)}>{value}</td>
  );
}

function TopicTable({ topics, correctScore }: { topics: TopicResult[]; correctScore: number }) {
  return (
    <table className="mt-3 w-full text-sm">
      <thead>
        <tr className="text-right text-xs text-muted-foreground">
          <th className="pb-1.5 text-left font-semibold">Topik</th>
          <th className="w-12 pb-1.5 font-semibold">Benar</th>
          <th className="w-12 pb-1.5 font-semibold">Salah</th>
          <th className="w-15 pb-1.5 font-semibold max-sm:hidden">Kosong</th>
          <th className="pb-1.5 max-sm:hidden">
            <span className="sr-only">Perbandingan</span>
          </th>
          <th className="w-22 pb-1.5 font-semibold max-sm:w-14">
            <span className="max-sm:hidden">Poin hilang</span>
            <span className="sm:hidden">Hilang</span>
          </th>
          <th className="w-18 pb-1.5 max-sm:w-12">
            <span className="sr-only">Latihan</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {topics.map((topic) => (
          <tr key={topic.code} className="border-t">
            <td className="py-0.5 pr-2">{topic.name}</td>
            <Count value={topic.correct} className="text-success" />
            <Count value={topic.wrong} className="text-destructive" />
            <td className="text-right text-muted-foreground tabular-nums max-sm:hidden">{topic.empty}</td>
            <td className="pl-5 max-sm:hidden">
              <SplitBar {...topic} className="ml-auto h-2 w-full max-w-36" />
            </td>
            <td className="text-right font-bold tabular-nums">{(topic.total - topic.correct) * correctScore}</td>
            <td className="text-right">
              <Link
                href={`/latihan/${topic.code}`}
                aria-label={`Latih topik ${topic.name}`}
                className="inline-flex min-h-9 items-center rounded-md pl-2 font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:min-h-11"
              >
                Latih
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type Outcome = "correct" | "wrong" | "empty" | "withdrawn";

// Yang salah diberi garis tepi, supaya beda dari yang benar bukan cuma warnanya.
const outcomeClass: Record<Outcome, string> = {
  correct: "border-transparent bg-green-100 text-green-800",
  wrong: "border-destructive bg-red-100 text-red-800",
  empty: "border-transparent bg-slate-200 text-slate-600",
  withdrawn: "border-dashed border-input text-muted-foreground",
};

const outcomeLabel: Record<Outcome, string> = {
  correct: "benar",
  wrong: "salah",
  empty: "kosong",
  withdrawn: "ditarik",
};

function AnswerMap({ attempt, onSelect }: { attempt: Attempt; onSelect: (index: number) => void }) {
  return (
    <ol className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(26px,1fr))] gap-[5px] max-md:grid-cols-[repeat(auto-fill,minmax(44px,1fr))]">
      {attempt.paper.questions.map((question, index) => {
        const key = attempt.results?.[question.id]?.answerKey;
        const { choice } = attempt.answers[index];
        const outcome: Outcome = !key ? "withdrawn" : !choice ? "empty" : choice === key ? "correct" : "wrong";
        return (
          <li key={question.id}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Soal ${index + 1}, ${outcomeLabel[outcome]}`}
              className={cn(
                "flex aspect-square w-full cursor-pointer items-center justify-center rounded-md border-[1.5px] text-[11px] font-semibold tabular-nums outline-none hover:brightness-95 focus-visible:ring-3 focus-visible:ring-ring/50 max-md:text-xs",
                outcomeClass[outcome],
              )}
            >
              {index + 1}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
