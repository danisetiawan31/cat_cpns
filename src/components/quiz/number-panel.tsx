"use client";

import { cn } from "cn";
import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import type { CellState } from "@/lib/quiz/session";

type Props = {
  states: CellState[];
  current: number;
  onSelect: (index: number) => void;
  finishLabel: string;
  onFinish: () => void;
  onClose?: () => void;
  /** Huruf opsi terakhir, untuk petunjuk tombol keyboard. */
  lastLetter?: string;
  /** Arti tombol Enter di petunjuk keyboard. */
  enterHint?: string;
  /** Membaca pembahasan: warna nomor menunjukkan benar, salah, atau kosong. */
  review?: boolean;
};

const cellClass: Record<CellState, string> = {
  done: "border-primary bg-primary text-primary-foreground",
  doubt: "border-warm bg-warm text-warm-foreground",
  idle: "border-input bg-background text-slate-700 hover:bg-primary-soft",
  correct: "border-success bg-success text-white",
  // Garis tebal tanpa isi penuh, supaya beda dari yang benar bukan cuma warnanya.
  wrong: "border-2 border-destructive bg-destructive/10 text-destructive",
};

type SummaryItem = { state: CellState; label: string; cell: string; swatch: string };

const workSummary: SummaryItem[] = [
  { state: "done", label: "Dijawab", cell: "dijawab", swatch: "bg-primary" },
  { state: "doubt", label: "Ragu-ragu", cell: "ragu-ragu", swatch: "bg-warm" },
  { state: "idle", label: "Belum", cell: "belum dijawab", swatch: "border border-slate-400" },
];

const reviewSummary: SummaryItem[] = [
  { state: "correct", label: "Benar", cell: "benar", swatch: "bg-success" },
  { state: "wrong", label: "Salah", cell: "salah", swatch: "border-2 border-destructive" },
  { state: "idle", label: "Kosong", cell: "tidak dijawab", swatch: "border border-slate-400" },
];

export function NumberPanel({
  states,
  current,
  onSelect,
  finishLabel,
  onFinish,
  onClose,
  lastLetter = "E",
  enterHint = "Periksa / lanjut",
  review = false,
}: Props) {
  const summary = review ? reviewSummary : workSummary;
  const cellLabel = Object.fromEntries(summary.map((item) => [item.state, item.cell]));

  return (
    <div className="@container h-full overflow-y-auto [scrollbar-width:thin]">
      <div className="flex flex-col gap-4 px-[26px] py-6">
        <div className="flex min-h-8 items-center gap-2">
          <h2 className="text-sm font-semibold">Daftar soal</h2>
          <span className="ml-auto text-[13px] text-muted-foreground @max-[17rem]:hidden">{states.length} soal</span>
          {onClose && (
            <Button
              variant="outline"
              size="icon"
              onClick={onClose}
              aria-label="Tutup daftar soal"
              className="@max-[17rem]:ml-auto"
            >
              <XIcon />
            </Button>
          )}
        </div>

        <ol className="grid grid-cols-[repeat(auto-fill,minmax(29px,1fr))] gap-[5px] max-md:grid-cols-[repeat(auto-fill,minmax(44px,1fr))]">
          {states.map((state, index) => (
            <li key={index}>
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-label={`Soal ${index + 1}, ${cellLabel[state]}`}
                aria-current={index === current ? "step" : undefined}
                className={cn(
                  "flex aspect-square w-full cursor-pointer items-center justify-center rounded-md border text-xs font-semibold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  cellClass[state],
                  index === current && "border-foreground ring-1 ring-foreground",
                )}
              >
                {index + 1}
              </button>
            </li>
          ))}
        </ol>

        {/* Panel sempit: ringkasan jadi daftar; panel lebar: tiga kotak. */}
        <dl className="flex flex-col gap-1 @min-[19rem]:grid @min-[19rem]:grid-cols-3 @min-[19rem]:gap-2">
          {summary.map((item) => (
            <div
              key={item.state}
              className="flex flex-row-reverse items-center justify-end gap-1 text-xs text-muted-foreground @min-[19rem]:flex-col-reverse @min-[19rem]:justify-center @min-[19rem]:rounded-lg @min-[19rem]:border @min-[19rem]:bg-background @min-[19rem]:py-2.5"
            >
              <dt className="flex items-center gap-1.5">
                <span className={cn("size-2.5 rounded-[3px] @max-[19rem]:hidden", item.swatch)} aria-hidden />
                <span className="@max-[19rem]:lowercase">{item.label}</span>
              </dt>
              <dd className="flex items-center gap-1.5 @min-[19rem]:text-xl @min-[19rem]:font-bold @min-[19rem]:text-foreground">
                <span className={cn("size-2.5 rounded-[3px] @min-[19rem]:hidden", item.swatch)} aria-hidden />
                {states.filter((state) => state === item.state).length}
              </dd>
            </div>
          ))}
        </dl>

        <Button variant="outline" onClick={onFinish}>
          {finishLabel}
        </Button>

        <ul className="mt-2 flex flex-col gap-2 border-t pt-5 text-[13px] text-muted-foreground max-md:hidden">
          {!review && (
            <>
              <Hint keys={`A – ${lastLetter}`}>Pilih jawaban</Hint>
              <Hint keys="Enter">{enterHint}</Hint>
            </>
          )}
          <Hint keys="← →">Pindah soal</Hint>
        </ul>
      </div>
    </div>
  );
}

function Hint({ keys, children }: { keys: string; children: string }) {
  return (
    <li className="flex items-center gap-2.5">
      <Kbd className="h-6 min-w-14 border bg-background">{keys}</Kbd>
      {children}
    </li>
  );
}
