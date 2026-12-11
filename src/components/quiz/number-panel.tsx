"use client";

import { cn } from "cn";
import { XIcon } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import type { CellState } from "@/lib/quiz/session";

type Props = {
  states: CellState[];
  /** Soal yang ditandai ragu-ragu; penandanya menempel di atas warna statusnya. */
  doubts?: boolean[];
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
  idle: "border-input bg-background text-slate-700 hover:bg-primary-soft",
  correct: "border-success bg-success text-white",
  // Garis tebal tanpa isi penuh, supaya beda dari yang benar bukan cuma warnanya.
  wrong: "border-2 border-destructive bg-destructive/10 text-destructive",
};

type SummaryItem = { state: CellState | "doubt"; label: string; cell: string; swatch: string };

const workSummary: SummaryItem[] = [
  { state: "done", label: "Dijawab", cell: "dijawab", swatch: "bg-primary" },
  { state: "doubt", label: "Ragu-ragu", cell: "ragu-ragu", swatch: "rounded-full border border-warm-foreground bg-warm" },
  { state: "idle", label: "Belum", cell: "belum dijawab", swatch: "border border-slate-400" },
];

const reviewSummary: SummaryItem[] = [
  { state: "correct", label: "Benar", cell: "benar", swatch: "bg-success" },
  { state: "wrong", label: "Salah", cell: "salah", swatch: "border-2 border-destructive" },
  { state: "idle", label: "Kosong", cell: "tidak dijawab", swatch: "border border-slate-400" },
];

export function NumberPanel({
  states,
  doubts,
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
  const currentCell = useRef<HTMLButtonElement>(null);
  // Dengan 100 soal daftarnya digulung; nomor yang sedang dibuka harus langsung terlihat.
  useEffect(() => {
    // Dengan kurung kurawal: di Chrome baru scrollIntoView mengembalikan Promise,
    // yang akan dikira React sebagai fungsi pembersih.
    currentCell.current?.scrollIntoView({ block: "nearest" });
  }, [current]);
  const cellLabel = Object.fromEntries(summary.map((item) => [item.state, item.cell]));
  // Ragu-ragu dihitung terpisah: soal yang sama tetap masuk "Dijawab" atau "Belum".
  const count = (key: SummaryItem["state"]) =>
    key === "doubt" ? (doubts?.filter(Boolean).length ?? 0) : states.filter((state) => state === key).length;

  return (
    <div className="@container h-full overflow-y-auto [scrollbar-width:thin]">
      {/* Hanya daftar nomor yang digulung; ringkasan dan tombol selesai selalu terlihat. */}
      <div className="flex max-h-full flex-col gap-4 px-[26px] py-6">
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
                {count(item.state)}
              </dd>
            </div>
          ))}
        </dl>

        <ol className="-m-1.5 grid min-h-14 content-start overflow-y-auto p-1.5 [scrollbar-width:thin] grid-cols-[repeat(auto-fill,minmax(36px,1fr))] gap-[5px] max-md:grid-cols-[repeat(auto-fill,minmax(44px,1fr))]">
          {states.map((state, index) => (
            <li key={index}>
              <button
                ref={index === current ? currentCell : undefined}
                type="button"
                onClick={() => onSelect(index)}
                aria-label={`Soal ${index + 1}, ${cellLabel[state]}${doubts?.[index] ? ", ragu-ragu" : ""}`}
                aria-current={index === current ? "step" : undefined}
                className={cn(
                  "relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-md border text-xs font-semibold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  cellClass[state],
                  index === current && "border-foreground ring-1 ring-foreground",
                )}
              >
                {index + 1}
                {doubts?.[index] && (
                  <span
                    className="absolute -top-1 -right-1 size-2.5 rounded-full border border-warm-foreground bg-warm"
                    aria-hidden
                  />
                )}
              </button>
            </li>
          ))}
        </ol>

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
