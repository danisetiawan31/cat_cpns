"use client";

import { cn } from "cn";
import Link from "next/link";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import type { TestTypeCode } from "@/lib/config";
import { SUBJECT } from "@/lib/site";
import { createAttempt, grade, weakestTopics, type Attempt, type TopicScore } from "@/lib/tryout/attempt";
import { addScore } from "@/lib/tryout/history";
import { RESULT_HASH } from "@/lib/tryout/screen";
import { startTryout } from "./actions";
import { saveAttempt } from "./attempt-store";
import { BrandPage } from "./brand-page";
import { recordScore, useHistory } from "./history-store";
import { ProgressCard, StudyCard } from "./side-cards";
import { StartCard } from "./start-card";
import { TopicTable } from "./topic-table";
import { showHash } from "./use-hash";

export type TryoutInfo = {
  /** Soal terverifikasi yang tersedia, paling banyak sejumlah aturan tes. */
  questionCount: number;
  /** Soalnya sudah cukup; selama belum, tryout tidak bisa dimulai. */
  ready: boolean;
  durationSeconds: number;
  fullCount: number;
  /** Durasi tryout lengkap, walau bank soal belum penuh. */
  fullMinutes: number;
  correctScore: number;
  /** Topik yang punya soal, dengan jumlah soalnya dalam satu tryout. */
  topics: { code: string; name: string; min: number; max: number }[];
};

type Row = TryoutInfo["topics"][number] & { score?: TopicScore };

// Terlemah di atas, dengan urutan yang sama seperti saran di sampingnya.
function weakestFirst(rows: Row[]): Row[] {
  const order = weakestTopics(
    rows.flatMap((row) => (row.score ? [row.score] : [])),
    rows.length,
  ).map((score) => score.code);
  const rank = (row: Row) => {
    if (!row.score) return rows.length + 1; // belum pernah diuji
    const position = order.indexOf(row.code);
    return position < 0 ? rows.length : position; // benar semua
  };
  return [...rows].sort((a, b) => rank(a) - rank(b));
}

/** `last` adalah tryout sebelumnya yang sudah dinilai, bila ada. */
export function TryoutIntro({ testType, info, last }: { testType: TestTypeCode; info: TryoutInfo; last: Attempt | null }) {
  const [starting, setStarting] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const history = useHistory(testType);

  async function start() {
    setStarting(true);
    setFailure(null);
    try {
      const response = await startTryout(testType);
      // Waktu mulai berjalan sejak soal diterima.
      if (response.ok) {
        // Nilai lama dicatat dulu, karena tryout baru menggantikannya.
        if (last) recordScore(testType, last);
        saveAttempt(testType, createAttempt(response.paper, Date.now()));
      } else setFailure(response.message);
    } catch {
      setFailure("Koneksi terputus. Coba mulai lagi.");
    } finally {
      setStarting(false);
    }
  }

  if (!info.ready) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <h1 className="text-2xl font-bold">Tryout belum dibuka</h1>
        <p className="text-muted-foreground">
          Tryout memakai {info.fullCount} soal seperti ujian sungguhan. Baru ada {info.questionCount} soal terverifikasi.
        </p>
        <Link href="/latihan" className={buttonVariants({ className: "mt-3" })}>
          Latihan dulu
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

  const hasSide = records.length > 0 || Boolean(weakest);
  const [exam, position] = SUBJECT.split(" · ");

  return (
    <BrandPage>
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-[28px]">Tryout {exam}</h1>
        <p className="mt-1 text-sm text-slate-600">{position}</p>
      </div>

      <StartCard info={info} starting={starting} failure={failure} onStart={() => void start()} />

      <div className={cn("grid items-start gap-5", hasSide && "lg:grid-cols-[minmax(0,1fr)_22.375rem]")}>
        <TopicTable
          title={result ? "Isi tryout dan kemampuanmu" : "Isi tryout"}
          note={result ? "Dari tryout terakhir, terlemah di atas" : undefined}
          rows={rows.map((row) => ({ ...row, questions: row.min === row.max ? `${row.min}` : `${row.min}–${row.max}` }))}
          withScore={result !== null}
          weakestCode={weakest?.code}
        />
        {hasSide && (
          <div className="flex flex-col gap-4">
            {records.length > 0 && (
              <ProgressCard records={records} onShowResult={last ? () => showHash(RESULT_HASH) : undefined} />
            )}
            {weakest && <StudyCard topic={weakest} />}
          </div>
        )}
      </div>
    </BrandPage>
  );
}
