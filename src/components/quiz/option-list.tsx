"use client";

import { cn } from "cn";
import { CheckIcon, XIcon } from "lucide-react";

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
};

type State = "idle" | "selected" | "correct" | "wrong";

const rowClass: Record<State, string> = {
  idle: "border-slate-300",
  selected: "border-primary bg-primary-soft ring-1 ring-primary",
  correct: "border-success bg-success-soft ring-1 ring-success",
  wrong: "border-destructive bg-destructive/5 ring-1 ring-destructive",
};

// Setelah diperiksa, bulatan berbentuk cincin tebal sesuai hasilnya.
const dotClass: Record<State, string> = {
  idle: "",
  selected: "",
  correct: "border-[6px] border-success bg-background data-checked:border-success data-checked:bg-background",
  wrong: "border-[6px] border-destructive bg-background data-checked:border-destructive data-checked:bg-background",
};

export function OptionList({ options, value, onChange, answerKey = null, disabled = false, twoColumns = false }: Props) {
  const checked = answerKey !== null;

  return (
    <RadioGroup
      aria-label="Pilihan jawaban"
      value={value ?? ""}
      onValueChange={(letter: string) => onChange(letter)}
      readOnly={checked}
      disabled={disabled}
      className={cn("gap-2.5", twoColumns && "sm:grid-cols-2")}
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
              "flex min-h-13 items-center gap-3.5 rounded-xl border bg-background px-4 py-3 transition-colors",
              rowClass[state],
              !checked && !disabled && "cursor-pointer hover:border-primary/50",
            )}
          >
            <RadioGroupItem value={option.letter} className={cn("size-5 border-slate-500", dotClass[state])} />
            <span className="shrink-0 text-[15px] font-semibold text-muted-foreground">{option.letter}.</span>
            <span className="min-w-0 flex-1 break-words">
              {option.text}
              {option.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- gambar dari Storage, ukurannya tidak diketahui
                <img src={option.imageUrl} alt={`Gambar opsi ${option.letter}`} className="mt-2 max-h-40 rounded-md" />
              )}
            </span>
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
