import { cn } from "cn";
import { TargetIcon } from "lucide-react";
import Link from "next/link";

import { cardClass } from "@/components/card";
import { topicTone } from "@/components/home/topic-card";
import { getTopicInfo } from "@/lib/topics";
import type { TopicScore } from "@/lib/tryout/attempt";

export type TopicRow = {
  code: string;
  name: string;
  score?: TopicScore;
  /** Jumlah soal per tryout; dipakai di pembuka. */
  questions?: string;
  /** Poin yang hilang; dipakai di hasil. */
  lost?: number;
};

const levels = [
  { label: "Lemah", color: "bg-destructive", below: 0.5 },
  { label: "Cukup", color: "bg-amber-500", below: 0.7 },
  { label: "Kuat", color: "bg-success", below: Infinity },
];

function barColor(ratio: number) {
  return levels.find((level) => ratio < level.below)?.color;
}

type Props = { title: string; note?: string; rows: TopicRow[]; withScore: boolean; weakestCode?: string };

/** Satu baris per topik dengan batang kemampuan; dipakai di pembuka dan hasil tryout. */
export function TopicTable({ title, note, rows, withScore, weakestCode }: Props) {
  const showQuestions = rows.some((row) => row.questions !== undefined);
  const showLost = rows.some((row) => row.lost !== undefined);

  return (
    <section className={cn(cardClass, "p-4 sm:px-6 sm:py-5.5")}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
          <TargetIcon className="size-5" aria-hidden />
        </span>
        <div className="mr-auto">
          <h2 className="text-[15px] font-bold">{title}</h2>
          {note && <p className="text-xs text-muted-foreground">{note}</p>}
        </div>
        {withScore && (
          <ul className="flex gap-3 text-xs text-slate-600">
            {levels.map((level) => (
              <li key={level.label} className="flex items-center gap-1.5">
                <span className={cn("size-2.5 rounded-[3px]", level.color)} aria-hidden />
                {level.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      <table className="-mx-2.5 mt-3 w-[calc(100%+1.25rem)] border-separate border-spacing-0 text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground">
            <th className="pb-1.5 pl-2.5 font-semibold">Topik</th>
            {showQuestions && <th className="w-14 pb-1.5 text-right font-semibold">Soal</th>}
            {withScore && <th className="pb-1.5 pl-5 font-semibold">Jawaban benar</th>}
            {showLost && (
              <th className="w-14 pb-1.5 sm:w-20">
                <span className="sr-only">Poin hilang</span>
              </th>
            )}
            <th className="w-16 pb-1.5">
              <span className="sr-only">Latihan</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const weakest = row.code === weakestCode;
            const Icon = getTopicInfo(row.code, row.name).icon;
            const cell = cn("border-t py-1.5", weakest && "border-transparent bg-red-50");
            return (
              <tr key={row.code}>
                <td className={cn(cell, "pr-2 pl-2.5", weakest && "rounded-l-xl")}>
                  <span className="flex items-center gap-2.5">
                    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-[10px]", topicTone(row.code).soft)}>
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className={cn(weakest && "font-bold")}>{row.name}</span>
                    {weakest && (
                      <span className="rounded-full bg-destructive px-2 py-0.5 text-[11px] font-bold whitespace-nowrap text-white max-sm:hidden">
                        Paling lemah
                      </span>
                    )}
                  </span>
                </td>
                {showQuestions && <td className={cn(cell, "text-right text-slate-700 tabular-nums")}>{row.questions}</td>}
                {withScore && (
                  <td className={cn(cell, "pl-5")}>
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
                {showLost && (
                  <td className={cn(cell, "text-right text-xs font-bold whitespace-nowrap tabular-nums")}>
                    {row.lost ? (
                      <>
                        −{row.lost}
                        <span className="max-sm:sr-only"> poin</span>
                      </>
                    ) : (
                      <span className="font-normal text-muted-foreground">
                        0<span className="max-sm:sr-only"> poin</span>
                      </span>
                    )}
                  </td>
                )}
                <td className={cn(cell, "pr-2.5 text-right", weakest && "rounded-r-xl")}>
                  <Link
                    href={`/latihan/${row.code}`}
                    aria-label={`Latih topik ${row.name}`}
                    className="inline-flex min-h-9 items-center rounded-md pl-2 font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:min-h-11"
                  >
                    Latih
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
