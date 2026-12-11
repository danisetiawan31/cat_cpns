"use client";

import { cn } from "cn";
import Link from "next/link";
import { useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { SUBJECT } from "@/lib/site";
import { createAttempt, grade, weakestTopics, type Attempt, type TopicScore } from "@/lib/tryout/attempt";
import { addScore } from "@/lib/tryout/history";
import { RESULT_HASH } from "@/lib/tryout/screen";
import { startTryout } from "./actions";
import { saveAttempt } from "./attempt-store";
import { BrandPage, panelClass } from "./brand-page";
import { recordScore, useHistory } from "./history-store";
import { ScoreChart } from "./score-chart";
import { showHash } from "./use-hash";

export type TryoutInfo = {
  questionCount: number;
  durationSeconds: number;
  fullCount: number;
  correctScore: number;
  /** Topik yang punya soal, dengan jumlah soalnya dalam satu tryout. */
  topics: { code: string; name: string; min: number; max: number }[];
};

type TopicRow = TryoutInfo["topics"][number] & { score?: TopicScore };

// Terlemah di atas, dengan urutan yang sama seperti saran di sampingnya.
function weakestFirst(rows: TopicRow[]): TopicRow[] {
  const order = weakestTopics(
    rows.flatMap((row) => (row.score ? [row.score] : [])),
    rows.length,
  ).map((score) => score.code);
  const rank = (row: TopicRow) => {
    if (!row.score) return rows.length + 1; // belum pernah diuji
    const position = order.indexOf(row.code);
    return position < 0 ? rows.length : position; // benar semua
  };
  return [...rows].sort((a, b) => rank(a) - rank(b));
}

/** `last` adalah tryout sebelumnya yang sudah dinilai, bila ada. */
export function TryoutIntro({ info, last }: { info: TryoutInfo; last: Attempt | null }) {
  const [starting, setStarting] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const history = useHistory();

  async function start() {
    setStarting(true);
    setFailure(null);
    try {
      const response = await startTryout();
      // Waktu mulai berjalan sejak soal diterima.
      if (response.ok) {
        // Nilai lama dicatat dulu, karena tryout baru menggantikannya.
        if (last) recordScore(last);
        saveAttempt(createAttempt(response.paper, Date.now()));
      } else setFailure(response.message);
    } catch {
      setFailure("Koneksi terputus. Coba mulai lagi.");
    } finally {
      setStarting(false);
    }
  }

  if (info.questionCount === 0) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <h1 className="text-2xl font-bold">Belum ada soal</h1>
        <p className="text-muted-foreground">Tryout bisa dimulai setelah soal ditambahkan.</p>
        <Link href="/" className={buttonVariants({ className: "mt-3" })}>
          Ke beranda
        </Link>
      </main>
    );
  }

  const result = last ? grade(last) : null;
  const scores = new Map(result?.topics.map((topic) => [topic.code, topic]));
  const rows = weakestFirst(info.topics.map((topic) => ({ ...topic, score: scores.get(topic.code) })));
  const weakest = weakestTopics(
    rows.flatMap((row) => (row.score ? [row.score] : [])),
    1,
  )[0];
  const records =
    last && result
      ? addScore(history, {
          endsAt: last.endsAt,
          finishedAt: last.finishedAt ?? last.endsAt,
          score: result.score,
          maxScore: result.maxScore,
        })
      : history;

  return (
    <BrandPage>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-balance md:text-[28px]">Tryout {SUBJECT.replace(" ·", "")}</h1>
          <p className="mt-1.5 text-[15px] text-slate-700">
            {info.questionCount} soal pilihan ganda dalam {info.durationSeconds / 60} menit. Benar {info.correctScore} poin,
            salah atau kosong 0 poin.
          </p>
          {info.questionCount < info.fullCount && (
            <p className="mt-1 text-sm text-muted-foreground">
              Bank soal belum penuh. Tryout lengkap berisi {info.fullCount} soal.
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-col gap-2 md:items-end">
          <Button className="md:w-45" disabled={starting} onClick={() => void start()}>
            {starting ? "Menyiapkan soal..." : "Mulai tryout"}
          </Button>
          <p className="text-xs text-muted-foreground max-md:text-center">Waktu tetap jalan walau halaman ditutup</p>
          {failure && (
            <p role="alert" className="text-sm text-destructive">
              {failure}
            </p>
          )}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.375rem]">
        <section className={panelClass}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="text-[15px] font-bold">{result ? "Isi tryout dan kemampuanmu" : "Isi tryout"}</h2>
            {result && <p className="text-xs text-muted-foreground">Dari tryout terakhir, terlemah di atas</p>}
          </div>
          <TopicTable rows={rows} withScore={result !== null} />
        </section>

        <div className={cn(panelClass, "flex flex-col divide-y [&>section]:py-4 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0")}>
          {records.length > 0 && (
            <section>
              <h2 className="text-[15px] font-bold">Perkembangan nilaimu</h2>
              <ScoreChart records={records} />
              {last && (
                <>
                  <button
                    type="button"
                    onClick={() => showHash(RESULT_HASH)}
                    className="mt-1 flex min-h-9 cursor-pointer items-center rounded-md text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:min-h-11"
                  >
                    Lihat hasil terakhir
                  </button>
                  <p className="text-xs text-muted-foreground">Pembahasannya diganti saat kamu mulai tryout baru.</p>
                </>
              )}
            </section>
          )}
          {weakest && (
            <section>
              <h2 className="text-[15px] font-bold">Mulai belajar dari sini</h2>
              <p className="mt-1.5 text-sm text-slate-700">
                {weakest.name} paling lemah: baru {weakest.correct} dari {weakest.total} benar. Latih dulu sebelum tryout
                berikutnya.
              </p>
              <Link href={`/latihan/${weakest.code}`} className={buttonVariants({ variant: "outline", className: "mt-3 md:h-9" })}>
                Latih {weakest.name}
              </Link>
            </section>
          )}
          <section>
            <h2 className="text-[15px] font-bold">Selama ujian</h2>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 text-sm text-slate-700 marker:text-muted-foreground">
              <li>Jawaban tersimpan otomatis</li>
              <li>Boleh melompati dan mengganti jawaban</li>
              <li>Selesai sendiri saat waktu habis</li>
              <li>Pembahasan muncul setelah selesai</li>
            </ul>
          </section>
        </div>
      </div>
    </BrandPage>
  );
}

function barColor(ratio: number) {
  return ratio < 0.5 ? "bg-destructive" : ratio < 0.7 ? "bg-amber-500" : "bg-success";
}

function TopicTable({ rows, withScore }: { rows: TopicRow[]; withScore: boolean }) {
  return (
    <table className="mt-3 w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-muted-foreground">
          <th className="pb-1.5 font-semibold">Topik</th>
          <th className="w-14 pb-1.5 text-right font-semibold">Soal</th>
          {withScore && <th className="pb-1.5 pl-5 font-semibold">Jawaban benar</th>}
          <th className="w-14 pb-1.5">
            <span className="sr-only">Latihan</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.code} className="border-t">
            <td className="py-0.5 pr-2">{row.name}</td>
            <td className="text-right text-slate-700 tabular-nums">
              {row.min === row.max ? row.min : `${row.min}–${row.max}`}
            </td>
            {withScore && (
              <td className="pl-5">
                {row.score ? (
                  <span className="flex items-center gap-3">
                    <span className="h-2 w-40 overflow-hidden rounded-full bg-slate-200 max-sm:hidden" aria-hidden>
                      <span
                        className={cn("block h-full rounded-full", barColor(row.score.correct / row.score.total))}
                        style={{ width: `${(row.score.correct / row.score.total) * 100}%` }}
                      />
                    </span>
                    <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                      {row.score.correct} dari {row.score.total}
                      <span className="max-sm:hidden"> benar</span>
                    </span>
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">Belum diuji</span>
                )}
              </td>
            )}
            <td className="text-right">
              <Link
                href={`/latihan/${row.code}`}
                aria-label={`Latih topik ${row.name}`}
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
