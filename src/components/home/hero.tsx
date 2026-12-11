import { ArrowRightIcon, BookOpenIcon, CheckIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { SUBJECT } from "@/lib/site";

const promises = ["Gratis", "Tanpa akun", "Ada pembahasan"];

export function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-8 pb-20 md:px-6 lg:grid-cols-2 lg:pt-16 lg:pb-28">
      <div className="flex flex-col items-start gap-5">
        <p className="flex items-center gap-2 rounded-full border bg-background px-3.5 py-1.5 text-xs font-semibold text-blue-700">
          <SparklesIcon className="size-4" aria-hidden /> {SUBJECT}
        </p>
        <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl lg:text-[3.5rem]">
          Latihan SKB,
          <br />
          <span className="bg-linear-to-r from-primary to-violet-600 bg-clip-text text-transparent">
            tanpa rasa tegang.
          </span>
        </h1>
        <p className="max-w-lg text-lg text-muted-foreground">
          Coba tryout berwaktu, lihat topik yang masih lemah, lalu latih sampai paham. Salah itu bagian dari belajar.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/tryout" className={buttonVariants({ variant: "cta", size: "lg" })}>
            Mulai tryout <ArrowRightIcon aria-hidden />
          </Link>
          <Link href="#topik" className={buttonVariants({ variant: "outline", size: "lg", className: "rounded-xl" })}>
            <BookOpenIcon aria-hidden /> Latihan per topik
          </Link>
        </div>
        <ul className="mt-2 flex flex-wrap gap-5 text-sm font-medium text-slate-700">
          {promises.map((promise) => (
            <li key={promise} className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-success-soft text-success">
                <CheckIcon className="size-4" aria-hidden />
              </span>
              {promise}
            </li>
          ))}
        </ul>
      </div>
      <SampleQuestion />
    </section>
  );
}

const sampleOptions = [
  "Sistem Pemerintahan Berbasis Elektronik",
  "Sistem Pelayanan Birokrasi Elektronik",
  "Standar Pemerintahan Berbasis Elektronik",
];

// Hiasan: gambaran tampilan latihan, bukan soal yang bisa dijawab.
function SampleQuestion() {
  return (
    <div className="relative mx-auto w-full max-w-md max-lg:hidden" aria-hidden>
      <div className="absolute -top-10 -right-8 -bottom-10 left-10 rounded-3xl bg-linear-to-br from-primary to-[#4f46e5] shadow-[0_30px_60px_-25px_rgb(37_99_235/0.6)]" />
      <div className="relative rounded-2xl bg-card p-5 shadow-xl">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded-full bg-primary-soft px-2.5 py-1 font-semibold text-blue-700">Dasar hukum SPBE</span>
          <span className="text-muted-foreground">3 / 10</span>
        </div>
        <div className="mt-3 h-1 rounded-full bg-secondary">
          <div className="h-full w-[30%] rounded-full bg-primary" />
        </div>
        <p className="mt-4 mb-3 font-bold">Apa kepanjangan dari SPBE?</p>
        <ul className="flex flex-col gap-2.5 text-[13px]">
          {sampleOptions.map((option, index) => (
            <li
              key={option}
              className={
                index === 0
                  ? "flex items-center gap-3 rounded-lg border border-primary bg-primary-soft p-2.5 font-semibold"
                  : "flex items-center gap-3 rounded-lg border p-2.5"
              }
            >
              <span
                className={
                  index === 0
                    ? "flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
                    : "flex size-6 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-bold text-blue-700"
                }
              >
                {"ABC"[index]}
              </span>
              <span className="flex-1">{option}</span>
              {index === 0 && <CheckIcon className="size-4 text-primary" />}
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -top-16 -right-4 flex items-center gap-2.5 rounded-full bg-card py-2 pr-5 pl-2 text-[13px] font-semibold shadow-lg">
        <span className="flex size-8 items-center justify-center rounded-full bg-success text-white">
          <CheckIcon className="size-5" />
        </span>
        Jawaban benar
      </div>
      <div className="absolute -bottom-16 -left-6 flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-lg">
        <span className="size-11 rounded-full border-[5px] border-warm border-t-secondary" />
        <span className="text-xs text-muted-foreground">
          Skor latihan
          <span className="block text-base font-bold text-foreground">8 dari 10 benar</span>
        </span>
      </div>
    </div>
  );
}
