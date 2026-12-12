"use client";

import { cn } from "cn";
import { useState } from "react";

import { dayLabel } from "@/lib/tryout/attempt";
import { scoreSummary, type ScoreRecord } from "@/lib/tryout/history";

function dateLabel(time: number, now: number) {
  const day = dayLabel(time, now);
  if (day === "hari ini") return "Hari ini";
  if (day === "kemarin") return "Kemarin";
  return new Date(time).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

const BAR_HEIGHT = 96;
// Angka, batang, dan tanggal dipisah per baris supaya garis rata-rata tidak menabrak angka.
const row = "grid grid-cols-5 gap-3 text-center";

/** Batang nilai tryout terakhir, yang paling lama di kiri. `records` urut dari yang terbaru. */
export function ScoreChart({ records }: { records: ScoreRecord[] }) {
  const [now] = useState(() => Date.now());
  const latest = records[0];
  const summary = scoreSummary(records);
  // Nilai maksimal beda bila jumlah soalnya beda; rata-ratanya jadi tidak berarti.
  const comparable = records.every((item) => item.maxScore === latest.maxScore);
  const oldestFirst = [...records].reverse();
  const height = (score: number, maxScore: number) => Math.max(3, Math.round((score / maxScore) * BAR_HEIGHT));

  return (
    <>
      <p className="mt-1 text-[13px] text-slate-600">
        {summary
          ? `Terbaik ${summary.best} dari ${latest.maxScore}. Garis putus-putus: rata-rata ${summary.average}.`
          : comparable
            ? `Baru satu tryout, nilainya ${latest.score} dari ${latest.maxScore}.`
            : "Jumlah soalnya berbeda, jadi tinggi batang menunjukkan persentase."}
      </p>
      <ol className="sr-only">
        {oldestFirst.map((item) => (
          <li key={item.endsAt}>
            {dateLabel(item.finishedAt, now)}: {item.score} dari {item.maxScore}
          </li>
        ))}
      </ol>
      <div className="mt-3" aria-hidden>
        <div className={row}>
          {oldestFirst.map((item) => (
            <span key={item.endsAt} className={cn("text-xs tabular-nums", item === latest ? "font-bold" : "text-muted-foreground")}>
              {comparable ? item.score : `${item.score}/${item.maxScore}`}
            </span>
          ))}
        </div>
        <div className={cn(row, "relative mt-1.5 items-end")} style={{ height: BAR_HEIGHT }}>
          {oldestFirst.map((item) => (
            <span
              key={item.endsAt}
              className={cn(
                "rounded-t-[10px] rounded-b-sm bg-linear-to-b",
                item === latest ? "from-[#4f46e5] to-primary" : "from-indigo-200 to-blue-100",
              )}
              style={{ height: height(item.score, item.maxScore) }}
            />
          ))}
          {summary && (
            <span
              className="absolute inset-x-0 border-t-2 border-dashed border-slate-500/60"
              style={{ bottom: height(summary.average, latest.maxScore) }}
            />
          )}
        </div>
        <div className={cn(row, "mt-1")}>
          {oldestFirst.map((item) => (
            <span key={item.endsAt} className="text-[11px] whitespace-nowrap text-muted-foreground">
              {dateLabel(item.finishedAt, now)}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
