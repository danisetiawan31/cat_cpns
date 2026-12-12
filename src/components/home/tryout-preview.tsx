import { cn } from "cn";
import { ArrowRightIcon, ChartColumnIcon, CheckIcon, LayersIcon } from "lucide-react";
import Link from "next/link";

import { ExamClock, NightPanel, nightButtonClass, ScorePills, StatTiles } from "@/app/tryout/card-parts";
import { cardClass } from "@/components/card";
import { buttonVariants } from "@/components/ui/button";
import { tryoutDuration, tryoutOffer } from "@/lib/tryout/select";
import type { HomeData } from "@/lib/practice/types";

/** Tryout yang bisa dikerjakan sekarang, dengan gambaran daftar nomor saat bank soalnya penuh. */
export function TryoutPreview({ testType, topics }: HomeData) {
  const offer = tryoutOffer(testType, topics);
  const full = offer.questionCount >= testType.questionCount;
  // Bank masih kosong: tampilkan aturan tes lengkapnya.
  const shown = offer.questionCount > 0 ? offer : {
    questionCount: testType.questionCount,
    durationSeconds: tryoutDuration(testType.questionCount, testType),
    topicCount: topics.filter((topic) => topic.category === "core").length,
    maxScore: testType.questionCount * testType.correctScore,
  };
  const stats = [
    { icon: CheckIcon, solid: "bg-blue-600", soft: "bg-blue-50", value: shown.questionCount, label: "soal" },
    { icon: LayersIcon, solid: "bg-violet-600", soft: "bg-violet-50", value: shown.topicCount, label: "topik, dibagi rata" },
    { icon: ChartColumnIcon, solid: "bg-amber-700", soft: "bg-orange-50", value: shown.maxScore, label: "nilai maksimal" },
  ];

  return (
    <section id="tryout" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 pt-11 md:px-6 md:pt-14">
      <h2 className="mb-4.5 text-[1.375rem] leading-tight font-extrabold tracking-tight md:text-[1.625rem]">
        Sekali tryout, seperti ujian sungguhan
      </h2>
      <div className={cn(cardClass, "grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_22.375rem]")}>
        <div className="flex flex-col justify-center gap-4.5 p-4 sm:p-6">
          <StatTiles stats={stats} />
          <div>
            <ScorePills correctScore={testType.correctScore} />
            {!full && (
              <p className="mt-2 text-[13px] text-slate-600">
                Bank soal belum penuh. Tryout lengkap berisi {testType.questionCount} soal dalam {testType.durationMinutes}{" "}
                menit, nilai maksimal {testType.questionCount * testType.correctScore}.
              </p>
            )}
          </div>
          <NumberMap count={testType.questionCount} />
        </div>
        <NightPanel>
          <p className="relative text-[13px] font-semibold text-indigo-200">Waktu pengerjaan</p>
          <ExamClock durationSeconds={shown.durationSeconds} questionCount={shown.questionCount} />
          <Link href="/tryout" className={buttonVariants({ className: nightButtonClass })}>
            Mulai tryout <ArrowRightIcon aria-hidden />
          </Link>
          <p className="relative text-xs text-indigo-200">Waktu tetap jalan walau halaman ditutup</p>
        </NightPanel>
      </div>
    </section>
  );
}

const doubts = [9, 23, 31];
const current = 43;

const legend = [
  { label: "Dijawab", swatch: "border-primary bg-primary" },
  { label: "Ragu-ragu", swatch: "border-amber-600 bg-warm" },
  { label: "Belum", swatch: "border-slate-400 bg-white" },
];

// Hiasan: keadaan nomornya hanya contoh.
function NumberMap({ count }: { count: number }) {
  return (
    <div className="border-t pt-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold">
          Daftar nomor saat tryout lengkap <span className="font-medium text-slate-600">(contoh)</span>
        </h3>
        <ul className="flex flex-wrap gap-3.5 text-xs text-slate-600">
          {legend.map(({ label, swatch }) => (
            <li key={label} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-[3px] border", swatch)} aria-hidden /> {label}
            </li>
          ))}
        </ul>
      </div>
      <ol className="grid grid-cols-10 gap-[5px] lg:grid-cols-20" aria-hidden>
        {Array.from({ length: count }, (_, index) => {
          const number = index + 1;
          const doubt = doubts.includes(number);
          return (
            <li
              key={number}
              className={cn(
                "flex aspect-square items-center justify-center rounded-md border text-[10px] font-bold tabular-nums",
                doubt
                  ? "border-warm bg-warm text-warm-foreground"
                  : number < current
                    ? "border-primary bg-primary text-white"
                    : number === current
                      ? "border-2 border-primary text-blue-700"
                      : "border-slate-300 text-slate-600",
              )}
            >
              {number}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
