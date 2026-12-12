import { cn } from "cn";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { HeroCards } from "@/components/home/hero-cards";
import { SUBJECT } from "@/lib/site";

const promises = ["Gratis", "Tanpa akun", "Ada pembahasan"];

const action =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5.5 text-sm font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

/** Bagian atas beranda. `notice` (mis. tryout yang belum selesai) tampil di bawah navbar. */
export function Hero({ notice }: { notice?: ReactNode }) {
  return (
    <>
      <div className="[&>div]:pt-5">{notice}</div>
      <section className="mx-auto grid w-full max-w-6xl items-center gap-9 px-5 pt-7 md:px-6 lg:grid-cols-[minmax(0,31.25rem)_minmax(0,33.75rem)] lg:justify-between lg:gap-6">
        <div className="flex flex-col items-start gap-5">
          <p className="rounded-full bg-primary-soft px-3 py-1.5 text-[11px] font-bold text-blue-700 sm:text-xs">{SUBJECT}</p>
          <h1 className="text-[2rem] leading-[1.08] font-extrabold tracking-tight sm:text-[2.75rem] lg:text-[3.25rem]">
            Latihan SKB,
            <br />
            <span className="text-primary">tanpa rasa tegang.</span>
          </h1>
          <p className="max-w-md text-[15px] text-slate-700 sm:max-w-none sm:text-[17px]">
            Coba tryout berwaktu, lihat topik yang masih lemah, lalu latih sampai paham. Salah itu bagian dari belajar.
          </p>
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:gap-3">
            <Link href="/tryout" className={cn(action, "bg-primary text-primary-foreground hover:bg-primary/90")}>
              Mulai tryout <ArrowRightIcon className="size-4" aria-hidden />
            </Link>
            <Link href="/latihan" className={cn(action, "border border-slate-300 bg-white hover:bg-secondary")}>
              Latihan per topik
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-4.5 gap-y-2 text-[13px] font-semibold text-slate-700">
            {promises.map((promise) => (
              <li key={promise} className="flex items-center gap-1.5">
                <CheckIcon className="size-4 stroke-3 text-success" aria-hidden />
                {promise}
              </li>
            ))}
          </ul>
        </div>
        <HeroCards />
      </section>
    </>
  );
}
