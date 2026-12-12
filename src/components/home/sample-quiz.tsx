"use client";

import { cn } from "cn";
import Link from "next/link";
import { useState } from "react";

// Satu soal contoh untuk dicoba di beranda. Bukan dari bank soal, jadi jawabannya tidak dinilai.
const options = [
  "Sistem Pelayanan Birokrasi Elektronik",
  "Sistem Pemerintahan Berbasis Elektronik",
  "Standar Pemerintahan Berbasis Elektronik",
];
const answer = 1;

const focus = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function SampleQuiz() {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;

  return (
    <div className="w-full overflow-hidden rounded-2xl bg-card lg:max-w-md lg:justify-self-end text-foreground shadow-[0_30px_60px_-25px_rgb(10_15_60/0.55)]">
      <div className="h-1 bg-warm" aria-hidden />
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3 text-xs">
          <p className="font-bold">Coba satu soal</p>
          <p className="text-slate-600">Dasar hukum SPBE</p>
        </div>
        <h2 className="text-[17px] leading-snug font-bold">Apa kepanjangan dari SPBE?</h2>
        <ul className="flex flex-col gap-2">
          {options.map((option, index) => {
            const right = answered && index === answer;
            const wrong = index === picked && index !== answer;
            return (
              <li key={option}>
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => setPicked(index)}
                  className={cn(
                    "flex min-h-11 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm",
                    !answered && "cursor-pointer border-slate-300 hover:border-primary hover:bg-primary-soft",
                    right && "border-success bg-success-soft font-semibold",
                    wrong && "border-destructive bg-destructive/5",
                    answered && !right && !wrong && "border-slate-300",
                    focus,
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      right ? "bg-success text-white" : wrong ? "bg-destructive text-white" : "bg-primary-soft text-blue-700",
                    )}
                  >
                    {"ABC"[index]}
                  </span>
                  <span className="flex-1 leading-snug">{option}</span>
                  {right && <span className="text-xs font-bold text-success">Benar</span>}
                  {wrong && <span className="text-xs font-bold text-destructive">Kurang tepat</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {/* Selalu ada, supaya pembaca layar membacakan isinya saat muncul. */}
        <div role="status" className={answered ? "flex flex-col gap-1.5 rounded-xl bg-primary-soft px-3.5 py-3 text-[13px]" : "sr-only"}>
          {answered && (
            <>
              <p className="font-bold">{picked === answer ? "Tepat sekali." : "Belum tepat. Jawabannya B."}</p>
              <p className="text-slate-700">
                SPBE diatur dalam Peraturan Presiden Nomor 95 Tahun 2018 tentang Sistem Pemerintahan Berbasis Elektronik.
              </p>
              <div className="flex flex-wrap items-center gap-x-4 font-semibold">
                <Link href="/latihan/T01" className={cn("flex min-h-11 items-center rounded-md text-blue-700 hover:underline md:min-h-8", focus)}>
                  Lanjut ke latihan topik ini
                </Link>
                <button
                  type="button"
                  onClick={() => setPicked(null)}
                  className={cn("min-h-11 cursor-pointer rounded-md text-slate-600 hover:underline md:min-h-8", focus)}
                >
                  Ulangi
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
