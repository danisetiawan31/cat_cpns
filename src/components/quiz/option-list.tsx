"use client";

import { cn } from "cn";
import { CheckIcon, XIcon } from "lucide-react";

import { MathText } from "@/components/math-text";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Option } from "@/lib/practice/types";

type Props = {
  options: Option[];
  value: string | null;
  onChange: (letter: string) => void;
  /** Diisi setelah jawaban diperiksa; pilihan lalu terkunci. */
  answerKey?: string | null;
  disabled?: boolean;
  twoColumns?: boolean;
  /** Menulis "Tersimpan" di pilihan terpilih, untuk ujian yang menyimpan begitu dipilih. */
  savedMark?: boolean;
};

type State = "idle" | "selected" | "correct" | "wrong";

const rowClass: Record<State, string> = {
  idle: "border-slate-300",
  selected: "border-primary bg-primary-soft ring-1 ring-primary",
  correct: "border-success bg-success-soft ring-1 ring-success",
  wrong: "border-destructive bg-destructive/5 ring-1 ring-destructive",
};

// Huruf opsi di dalam bulatan; bulatannya terisi sesuai keadaan.
const bubbleClass: Record<State, string> = {
  idle: "border-slate-500 text-slate-700",
  selected: "border-primary bg-primary text-white",
  correct: "border-success bg-success text-white",
  wrong: "border-destructive bg-destructive text-white",
};

export function OptionList({
  options,
  value,
  onChange,
  answerKey = null,
  disabled = false,
  twoColumns = false,
  savedMark = false,
}: Props) {
  const checked = answerKey !== null;

  return (
    <RadioGroup
      aria-label="Pilihan jawaban"
      value={value ?? ""}
      onValueChange={(letter: string) => onChange(letter)}
      readOnly={checked}
      disabled={disabled}
      className={cn("gap-2", twoColumns && "sm:grid-cols-2")}
    >
      {options.map((option) => {
        const state: State = checked
          ? option.letter === answerKey
            ? "correct"
            : option.letter === value
              ? "wrong"
              : "idle"
          : option.letter === value
            ? "selected"
            : "idle";

        return (
          <label
            key={option.letter}
            className={cn(
              "flex min-h-12 items-center gap-3.5 rounded-[14px] border-[1.5px] bg-background py-1.5 pr-4 pl-3.5 text-[15px] transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50 md:min-h-11.5",
              rowClass[state],
              !checked && !disabled && "cursor-pointer hover:border-primary/50",
            )}
          >
            {/* Radionya tetap ada untuk keyboard dan pembaca layar; yang terlihat bulatan hurufnya. */}
            <span className="sr-only">
              <RadioGroupItem value={option.letter} />
            </span>
            <span
              className={cn(
                "flex size-7.5 shrink-0 items-center justify-center rounded-full border-[1.5px] text-[13px] font-extrabold",
                bubbleClass[state],
              )}
            >
              {option.letter}
            </span>
            <span className="min-w-0 flex-1 break-words">
              <MathText text={option.text} />
              {option.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- gambar dari Storage, ukurannya tidak diketahui
                <img src={option.imageUrl} alt={`Gambar opsi ${option.letter}`} className="mt-2 max-h-40 rounded-md" />
              )}
            </span>
            {state === "selected" && savedMark && (
              <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-blue-700">
                <CheckIcon className="size-3.5" aria-hidden /> Tersimpan
              </span>
            )}
            {state === "correct" && (
              <span className="flex shrink-0 items-center gap-1 text-[13px] font-semibold text-success">
                <CheckIcon className="size-4" aria-hidden /> Benar
              </span>
            )}
            {state === "wrong" && (
              <span className="flex shrink-0 items-center gap-1 text-[13px] font-semibold text-destructive">
                <XIcon className="size-4" aria-hidden /> Pilihanmu
              </span>
            )}
          </label>
        );
      })}
    </RadioGroup>
  );
}
