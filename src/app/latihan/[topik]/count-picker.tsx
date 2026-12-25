"use client";

import { cn } from "cn";
import {
  ArrowLeftRightIcon,
  ArrowRightIcon,
  BookOpenCheckIcon,
  BookOpenIcon,
  CheckIcon,
  ClockIcon,
  MinusIcon,
  PlusIcon,
  TargetIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";

import { NightPanel, nightButtonClass, StatTiles, type Stat } from "@/app/tryout/card-parts";
import { cardClass } from "@/components/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { TestTypeCode } from "@/lib/config";
import { clampCount, countChoices } from "@/lib/practice/select";
import { useLastTryout } from "./use-last-tryout";

type Props = { code: string; testType: TestTypeCode; available: number; correctScore: number; scored: boolean };

const rules = [
  { icon: ClockIcon, text: "Tanpa timer, kerjakan santai" },
  { icon: CheckIcon, text: "Jawaban diperiksa per soal" },
  { icon: BookOpenCheckIcon, text: "Pembahasan langsung muncul" },
  { icon: ArrowLeftRightIcon, text: "Urutan soal diacak tiap mulai" },
];

const choiceClass =
  "flex h-30 flex-col justify-between gap-1 rounded-2xl border-2 border-slate-200 p-3.5 transition-colors has-data-checked:border-primary has-data-checked:bg-primary-soft has-focus-visible:ring-3 has-focus-visible:ring-ring/50";
const stepClass =
  "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-input bg-background outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default disabled:opacity-40 max-sm:size-10";

/** Jumlah soal dipilih dulu, lalu dimulai lewat satu tombol. */
export function CountPicker({ code, testType, available, correctScore, scored }: Props) {
  const router = useRouter();
  const presets = countChoices(available);
  const [choice, setChoice] = useState(String(presets[0]));
  // Teks, supaya kotaknya boleh kosong selagi diketik.
  const [own, setOwn] = useState(() => String(clampCount(Math.min(15, available - 1), available)));
  const [starting, startNavigation] = useTransition();
  const { own: tryout } = useLastTryout(testType, code);

  const ownCount = clampCount(Number(own), available);
  const count = choice === "own" ? ownCount : Number(choice);

  function setOwnCount(value: number) {
    setOwn(String(clampCount(value, available)));
    setChoice("own");
  }

  function start(event: FormEvent) {
    event.preventDefault();
    startNavigation(() => router.push(`/latihan/${code}?jumlah=${count}`));
  }

  const stats: Stat[] = [
    { icon: BookOpenIcon, solid: "bg-blue-600", soft: "bg-blue-50", value: available, label: "soal tersedia" },
    ...(tryout
      ? [
          {
            icon: TargetIcon,
            solid: "bg-amber-700",
            soft: "bg-orange-50",
            value: `${tryout.correct} dari ${tryout.total}`,
            label: "benar di tryout terakhir",
          },
        ]
      : []),
    {
      icon: CheckIcon,
      solid: "bg-success",
      soft: "bg-success-soft",
      value: scored ? `1–${correctScore}` : `+${correctScore}`,
      label: scored ? "poin per jawaban" : "poin per jawaban benar",
    },
  ];

  return (
    // noValidate: angka di luar batas dirapikan sendiri, tanpa pesan bawaan browser yang berbahasa Inggris.
    <form noValidate onSubmit={start} className={cn(cardClass, "grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_22.375rem]")}>
      <div className="flex min-w-0 flex-col justify-center gap-5 p-4 sm:p-6">
        <StatTiles stats={stats} className={tryout ? undefined : "grid-cols-2"} />

        <fieldset className="min-w-0 border-t pt-5">
          {/* float membuat legend mengikuti tata letak biasa, bukan menempel di garis atas. */}
          <legend className="float-left mb-3.5 w-full text-[15px] font-bold">Mau kerjakan berapa soal?</legend>
          <RadioGroup
            aria-label="Jumlah soal"
            value={choice}
            onValueChange={(value) => setChoice(String(value))}
            className="clear-both grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]"
          >
            {presets.map((preset) => (
              <Choice key={preset} value={String(preset)} number={preset} caption={preset === available ? "semua soal" : "soal"} />
            ))}
            {available > 1 && (
              <div className={choiceClass}>
                <label className="flex cursor-pointer items-center gap-2 text-[13px] font-bold">
                  <RadioGroupItem value="own" className="size-4.5" />
                  Atur sendiri
                </label>
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <Step label="Kurangi satu soal" disabled={ownCount <= 1} onClick={() => setOwnCount(ownCount - 1)}>
                      <MinusIcon className="size-4" aria-hidden />
                    </Step>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={available}
                      value={own}
                      aria-label="Jumlah soal pilihan sendiri"
                      onFocus={() => setChoice("own")}
                      onChange={(event) => {
                        const typed = event.target.value;
                        setOwn(Number(typed) > available ? String(available) : typed);
                        setChoice("own");
                      }}
                      onBlur={() => setOwn(String(ownCount))}
                      className="w-14 [appearance:textfield] rounded-md bg-transparent text-center text-[30px] leading-tight font-extrabold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <Step label="Tambah satu soal" disabled={ownCount >= available} onClick={() => setOwnCount(ownCount + 1)}>
                      <PlusIcon className="size-4" aria-hidden />
                    </Step>
                  </div>
                  <p className="text-center text-xs text-slate-600">dari 1 sampai {available}</p>
                </div>
              </div>
            )}
          </RadioGroup>
        </fieldset>
      </div>

      <NightPanel className="items-stretch text-left">
        <div className="relative">
          <p className="text-[13px] font-semibold text-indigo-200">Latihanmu</p>
          <p className="text-[40px] leading-tight font-extrabold tracking-tight tabular-nums">{count} soal</p>
          <p className="text-[13px] text-indigo-200">nilai sampai {count * correctScore} poin</p>
        </div>
        <ul className="relative flex flex-col gap-2 border-t border-white/20 pt-3.5 text-[13px] text-indigo-100">
          {rules.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2.5">
              <Icon className="size-4 shrink-0 text-indigo-300" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
        <Button type="submit" className={nightButtonClass} disabled={starting}>
          {starting ? "Menyiapkan soal..." : "Mulai latihan"}
          <ArrowRightIcon aria-hidden />
        </Button>
        <p className="relative text-center text-xs text-indigo-200">Hasilnya tidak disimpan.</p>
      </NightPanel>
    </form>
  );
}

function Choice({ value, number, caption }: { value: string; number: number; caption: string }) {
  return (
    <label className={cn(choiceClass, "cursor-pointer hover:border-primary/50")}>
      <RadioGroupItem value={value} className="size-4.5" />
      <span>
        <span className="block text-[30px] leading-tight font-extrabold tracking-tight tabular-nums">{number}</span>
        <span className="block text-xs text-slate-600">{caption}</span>
      </span>
    </label>
  );
}

function Step({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={stepClass}>
      {children}
    </button>
  );
}
