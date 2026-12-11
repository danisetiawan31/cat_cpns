"use client";

import { cn } from "cn";
import { useState } from "react";

import { dayLabel } from "@/lib/tryout/attempt";
import type { ScoreRecord } from "@/lib/tryout/history";

function dateLabel(time: number, now: number) {
  const day = dayLabel(time, now);
  if (day === "hari ini") return "Hari ini";
  if (day === "kemarin") return "Kemarin";
  return new Date(time).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

/** Batang nilai tryout terakhir, yang paling lama di kiri. `records` urut dari yang terbaru. */
export function ScoreChart({ records }: { records: ScoreRecord[] }) {
  const [now] = useState(() => Date.now());
  const latest = records[0];
  // Nilai maksimal beda bila jumlah soalnya beda; rata-ratanya jadi tidak berarti.
  const comparable = records.every((item) => item.maxScore === latest.maxScore);
  const total = records.reduce((sum, item) => sum + item.score, 0);

  return (
    <>
      <p className="mt-1 text-sm text-muted-foreground">
        {!comparable
          ? "Jumlah soalnya berbeda, jadi tinggi batang menunjukkan persentase."
          : records.length === 1
            ? `Baru satu tryout, nilainya ${latest.score} dari ${latest.maxScore}.`
            : `Terbaik ${Math.max(...records.map((item) => item.score))}, rata-rata ${Math.round(total / records.length)} dari ${latest.maxScore}.`}
      </p>
      <ol className="mt-3 grid grid-cols-5 items-end gap-3">
        {[...records].reverse().map((item) => {
          const newest = item === latest;
          return (
            <li key={item.endsAt} className="flex flex-col items-center gap-1">
              <span className={cn("text-xs tabular-nums", newest ? "font-bold" : "text-muted-foreground")}>
                {comparable ? item.score : `${item.score}/${item.maxScore}`}
              </span>
              <span
                className={cn("w-full rounded-sm", newest ? "bg-primary" : "bg-blue-200")}
                style={{ height: Math.max(3, Math.round((item.score / item.maxScore) * 96)) }}
                aria-hidden
              />
              <span className="text-[11px] whitespace-nowrap text-muted-foreground">{dateLabel(item.finishedAt, now)}</span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
