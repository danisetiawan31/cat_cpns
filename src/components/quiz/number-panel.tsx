"use client";

import { cn } from "cn";
import { LayoutGridIcon, XIcon } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { outcomeCellClass } from "@/components/quiz/cell-styles";
import { Button } from "@/components/ui/button";
import type { CellState } from "@/lib/quiz/session";

type Props = {
  states: CellState[];
  /** Soal yang ditandai ragu-ragu. */
  doubts?: boolean[];
  current: number;
  onSelect: (index: number) => void;
  finishLabel: string;
  onFinish: () => void;
  onClose?: () => void;
  /** Membaca pembahasan: warna nomor menunjukkan benar, salah, atau kosong. */
  review?: boolean;
  /** Di atas daftar, mis. jam ujian. */
  header?: ReactNode;
};

const cellClass: Record<CellState, string> = {
  done: "border-blue-300 bg-blue-100 text-blue-900 hover:bg-blue-200",
  idle: "border-slate-300 bg-background text-slate-700 hover:bg-primary-soft",
  correct: outcomeCellClass.correct,
  wrong: outcomeCellClass.wrong,
};

// Di pembahasan "idle" berarti tidak dijawab, warnanya sama dengan di peta jawaban.
const reviewCellClass: Record<CellState, string> = { ...cellClass, idle: outcomeCellClass.empty };

type Tally = { state: CellState | "doubt"; label: string; className: string };

const workTallies: Tally[] = [
  { state: "done", label: "dijawab", className: "bg-primary-soft text-blue-700" },
  { state: "doubt", label: "ragu-ragu", className: "bg-warm-soft text-amber-800" },
  { state: "idle", label: "belum", className: "bg-secondary text-slate-700" },
];

const reviewTallies: Tally[] = [
  { state: "correct", label: "benar", className: "bg-success-soft text-success" },
  { state: "wrong", label: "salah", className: "bg-red-50 text-destructive" },
  { state: "idle", label: "kosong", className: "bg-secondary text-slate-700" },
];

const cellLabel: Record<CellState, string> = {
  done: "dijawab",
  idle: "belum dijawab",
  correct: "benar",
  wrong: "salah",
};

export function NumberPanel({
  states,
  doubts,
  current,
  onSelect,
  finishLabel,
  onFinish,
  onClose,
  review = false,
  header,
}: Props) {
  const currentCell = useRef<HTMLButtonElement>(null);
  // Dengan 100 soal daftarnya bisa digulung; nomor yang sedang dibuka harus langsung terlihat.
  useEffect(() => {
    // Dengan kurung kurawal: di Chrome baru scrollIntoView mengembalikan Promise,
    // yang akan dikira React sebagai fungsi pembersih.
    currentCell.current?.scrollIntoView({ block: "nearest" });
  }, [current]);

  // Saat mengerjakan, soal ragu-ragu dihitung di kelompoknya sendiri, jadi ketiga angka berjumlah semua soal.
  const count = (key: Tally["state"]) =>
    key === "doubt"
      ? (doubts?.filter(Boolean).length ?? 0)
      : states.filter((state, index) => state === key && (review || !doubts?.[index])).length;

  return (
    <div className="h-full overflow-y-auto [scrollbar-width:thin]">
      {/* Hanya daftar nomor yang digulung; ringkasan dan tombol selesai selalu terlihat. */}
      <div className="flex max-h-full flex-col gap-3 p-3 md:py-3.5">
        {header}
        {/* Di HP panelnya sudah jadi lembar tersendiri, jadi tanpa bingkai kartu. */}
        <section className="flex min-h-0 flex-col gap-2.5 max-md:p-1 md:rounded-3xl md:border md:border-slate-200 md:bg-background md:p-4 md:shadow-[0_24px_48px_-34px_rgb(15_23_42/0.4)]">
          <div className="flex min-h-8 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-violet-600 text-white">
              <LayoutGridIcon className="size-4" aria-hidden />
            </span>
            <h2 className="mr-auto text-[15px] font-bold">Daftar soal</h2>
            {onClose && (
              <Button variant="outline" size="icon" className="rounded-full" onClick={onClose} aria-label="Tutup daftar soal">
                <XIcon />
              </Button>
            )}
          </div>

          <dl className="grid grid-cols-3 gap-2">
            {(review ? reviewTallies : workTallies).map((item) => (
              <div key={item.state} className={cn("flex flex-col-reverse rounded-[14px] px-3 py-2", item.className)}>
                <dt className="text-xs whitespace-nowrap text-slate-600">{item.label}</dt>
                <dd className="text-xl leading-tight font-extrabold tabular-nums">{count(item.state)}</dd>
              </div>
            ))}
          </dl>

          <ol className="-m-1.5 grid min-h-14 grid-cols-[repeat(auto-fill,minmax(26px,1fr))] content-start gap-[5px] overflow-y-auto p-1.5 [scrollbar-width:thin] max-md:grid-cols-[repeat(auto-fill,minmax(44px,1fr))]">
            {states.map((state, index) => {
              const doubt = doubts?.[index] ?? false;
              return (
                <li key={index}>
                  <button
                    ref={index === current ? currentCell : undefined}
                    type="button"
                    onClick={() => onSelect(index)}
                    aria-label={`Soal ${index + 1}, ${cellLabel[state]}${doubt ? ", ragu-ragu" : ""}`}
                    aria-current={index === current ? "step" : undefined}
                    className={cn(
                      "relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-[7px] border-[1.5px] text-[11px] font-bold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 max-md:text-xs",
                      (review ? reviewCellClass : cellClass)[state],
                      doubt && !review && "border-amber-600 bg-amber-200 text-amber-900 hover:bg-amber-300",
                      index === current && "ring-2 ring-foreground ring-offset-1",
                    )}
                  >
                    {index + 1}
                    {/* Di pembahasan warna sudah dipakai untuk benar-salah, jadi ragu-ragu berupa titik. */}
                    {doubt && review && (
                      <span
                        className="absolute -top-1 -right-1 size-2.5 rounded-full border border-warm-foreground bg-warm"
                        aria-hidden
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          <Button variant="outline" onClick={onFinish} className="shrink-0 rounded-full font-semibold md:h-10">
            {finishLabel}
          </Button>
        </section>
      </div>
    </div>
  );
}
