import { cn } from "cn";
import { ArrowRightIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import Link from "next/link";

import { cardClass } from "@/components/card";
import { buttonVariants } from "@/components/ui/button";
import { getTopicInfo } from "@/lib/topics";
import type { TopicScore } from "@/lib/tryout/attempt";
import { scoreChange, type ScoreRecord } from "@/lib/tryout/history";
import { ScoreChart } from "./score-chart";

/** `records` urut dari yang terbaru; `onShowResult` kosong bila hasil terakhir sudah tidak ada. */
export function ProgressCard({ records, onShowResult }: { records: ScoreRecord[]; onShowResult?: () => void }) {
  const change = scoreChange(records, records[0]);
  const Trend = change !== null && change < 0 ? TrendingDownIcon : TrendingUpIcon;

  return (
    <section className={cn(cardClass, "p-4 sm:px-6 sm:py-5.5")}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold">Perkembangan nilaimu</h2>
        {change ? (
          <span
            className={cn(
              "inline-flex h-6.5 items-center gap-1 rounded-full px-2.5 text-xs font-bold tabular-nums",
              change > 0 ? "bg-success-soft text-success" : "bg-red-50 text-destructive",
            )}
          >
            <Trend className="size-3.5" aria-hidden />
            <span className="sr-only">Dibanding tryout sebelumnya </span>
            {change > 0 ? `+${change}` : change}
          </span>
        ) : null}
      </div>
      <ScoreChart records={records} />
      {onShowResult && (
        <>
          <button
            type="button"
            onClick={onShowResult}
            className="mt-2 flex min-h-9 cursor-pointer items-center rounded-md text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:min-h-11"
          >
            Lihat hasil terakhir
          </button>
          <p className="text-xs text-muted-foreground">Pembahasannya diganti saat kamu mulai tryout baru.</p>
        </>
      )}
    </section>
  );
}

// Di atas jumlah ini petaknya terlalu kecil, jadi diganti satu batang.
const MAX_SEGMENTS = 20;

/** Ajakan melatih topik yang paling lemah di tryout terakhir. */
export function StudyCard({ topic }: { topic: TopicScore }) {
  const Icon = getTopicInfo(topic.code, topic.name).icon;

  return (
    <section className="rounded-3xl border border-orange-200 bg-linear-140 from-orange-50 to-orange-100 p-4 shadow-[0_24px_48px_-34px_rgb(180_83_9/0.55)] sm:px-6 sm:py-5.5">
      <div className="flex items-center gap-3.5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-700 text-white">
          <Icon className="size-5.5" aria-hidden />
        </span>
        <div>
          <p className="text-xs text-orange-900">Mulai belajar dari sini</p>
          <h2 className="text-lg font-extrabold">{topic.name}</h2>
        </div>
      </div>
      <div className="mt-4 mb-1.5 flex gap-1" aria-hidden>
        {topic.total <= MAX_SEGMENTS ? (
          Array.from({ length: topic.total }, (_, index) => (
            <span key={index} className={cn("h-2 flex-1 rounded-full", index < topic.correct ? "bg-amber-700" : "bg-white")} />
          ))
        ) : (
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-white">
            <span className="block h-full bg-amber-700" style={{ width: `${(topic.correct / topic.total) * 100}%` }} />
          </span>
        )}
      </div>
      <p className="text-[13px] text-slate-700">
        Baru {topic.correct} dari {topic.total} soal yang benar. Latih dulu sebelum tryout berikutnya.
      </p>
      <Link
        href={`/latihan/${topic.code}`}
        className={buttonVariants({ className: "mt-3.5 rounded-full bg-amber-700 px-4.5 font-bold text-white hover:bg-amber-800 md:h-10" })}
      >
        Latih {topic.name}
        <ArrowRightIcon aria-hidden />
      </Link>
    </section>
  );
}
