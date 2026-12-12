import { cn } from "cn";
import { CheckIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { SampleQuiz } from "@/components/home/sample-quiz";
import { SUBJECT } from "@/lib/site";

const promises = ["Gratis", "Tanpa akun", "Ada pembahasan"];

const action =
  "inline-flex h-11 items-center justify-center rounded-full px-5 text-sm outline-none md:h-10 focus-visible:ring-3 focus-visible:ring-white/70";

/** Bagian atas beranda. `notice` (mis. tryout yang belum selesai) tampil di bawah navbar. */
export function Hero({ notice }: { notice?: ReactNode }) {
  return (
    // Ditarik ke atas sejauh tinggi navbar, supaya gradasinya ada di belakangnya.
    <div className="relative -mt-17 overflow-hidden rounded-b-[1.75rem] bg-[linear-gradient(135deg,#1e3a8a,#2563eb_55%,#4f46e5)] pt-17 text-white md:-mt-16 md:rounded-b-[2.25rem] md:pt-16">
      <div className="absolute -top-56 -right-44 size-130 rounded-full bg-blue-300/30 blur-[100px]" aria-hidden />
      <div className="absolute -bottom-48 -left-44 size-105 rounded-full bg-violet-400/30 blur-[100px]" aria-hidden />
      <div className="relative">
        <div className="[&>div]:pt-5">{notice}</div>
        <section className="mx-auto grid w-full max-w-6xl items-start gap-8 px-5 pt-6 pb-10 md:px-6 lg:grid-cols-[minmax(0,33rem)_minmax(0,1fr)] lg:gap-14 lg:pt-10 lg:pb-14">
          <div className="flex flex-col items-start gap-4 lg:pt-4">
            <p className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[11px] font-semibold sm:text-xs">
              {SUBJECT}
            </p>
            <h1 className="text-[2rem] leading-[1.12] font-extrabold tracking-tight sm:text-[2.75rem]">
              Latihan SKB,
              <br />
              <span className="text-warm">tanpa rasa tegang.</span>
            </h1>
            <p className="max-w-md text-[15px] text-indigo-100 sm:text-base">
              Coba tryout berwaktu, lihat topik yang masih lemah, lalu latih sampai paham. Salah itu bagian dari belajar.
            </p>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:gap-3">
              <Link href="/tryout" className={cn(action, "bg-warm font-bold text-[#422006] hover:brightness-105")}>
                Mulai tryout
              </Link>
              <Link href="/latihan" className={cn(action, "border border-white/50 bg-white/10 font-semibold hover:bg-white/20")}>
                Latihan per topik
              </Link>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-medium">
              {promises.map((promise) => (
                <li key={promise} className="flex items-center gap-1.5">
                  <CheckIcon className="size-4 stroke-3 text-warm" aria-hidden />
                  {promise}
                </li>
              ))}
            </ul>
          </div>
          <SampleQuiz />
        </section>
      </div>
    </div>
  );
}
