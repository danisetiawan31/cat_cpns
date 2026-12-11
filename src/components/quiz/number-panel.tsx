"use client";

import { cn } from "cn";
import { XIcon } from "lucide-react";
import { useEffect, useRef } from "react";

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
  /** Satu kalimat di bawah tombol selesai. */
  note?: string;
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

type SummaryItem = { state: CellState | "doubt"; label: string; swatch: string };

const workSummary: SummaryItem[] = [
  { state: "done", label: "dijawab", swatch: "bg-primary" },
  { state: "doubt", label: "ragu-ragu", swatch: "border border-warm-foreground bg-warm" },
  { state: "idle", label: "belum", swatch: "border border-slate-500" },
];

const reviewSummary: SummaryItem[] = [
  { state: "correct", label: "benar", swatch: "bg-success" },
  { state: "wrong", label: "salah", swatch: "border-2 border-destructive" },
  { state: "idle", label: "kosong", swatch: "border border-slate-500" },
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
  note,
  review = false,
}: Props) {
  const currentCell = useRef<HTMLButtonElement>(null);
  // Dengan 100 soal daftarnya bisa digulung; nomor yang sedang dibuka harus langsung terlihat.
  useEffect(() => {
    // Dengan kurung kurawal: di Chrome baru scrollIntoView mengembalikan Promise,
    // yang akan dikira React sebagai fungsi pembersih.
    currentCell.current?.scrollIntoView({ block: "nearest" });
  }, [current]);

  // Saat mengerjakan, soal ragu-ragu dihitung di kelompoknya sendiri, jadi ketiga angka berjumlah semua soal.
  const count = (key: SummaryItem["state"]) =>
    key === "doubt"
      ? (doubts?.filter(Boolean).length ?? 0)
      : states.filter((state, index) => state === key && (review || !doubts?.[index])).length;

  return (
    <div className="h-full overflow-y-auto [scrollbar-width:thin]">
      {/* Hanya daftar nomor yang digulung; ringkasan dan tombol selesai selalu terlihat. */}
      <div className="flex max-h-full flex-col gap-3.5 px-4 py-5">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold">Daftar soal</h2>
          {onClose && (
            <Button variant="outline" size="icon" onClick={onClose} aria-label="Tutup daftar soal">
              <XIcon />
            </Button>
          )}
        </div>

        <dl className="grid grid-cols-3 gap-2 border-b pb-3">
          {(review ? reviewSummary : workSummary).map((item) => (
            <div key={item.state} className="flex flex-col-reverse">
              <dt className="flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground">
                <span className={cn("size-2.5 shrink-0 rounded-full", item.swatch)} aria-hidden />
                {item.label}
              </dt>
              <dd className="text-xl font-bold tabular-nums">{count(item.state)}</dd>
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
                    "relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-md border text-[11px] font-semibold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 max-md:text-xs",
                    cellClass[state],
                    doubt && !review && "border-amber-500 bg-warm text-warm-foreground hover:bg-warm",
                    index === current && "border-foreground ring-1 ring-foreground",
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

        <Button variant="outline" onClick={onFinish} className="shrink-0 md:h-10">
          {finishLabel}
        </Button>
        {note && <p className="-mt-1 text-xs text-muted-foreground">{note}</p>}
      </div>
    </div>
  );
}
