import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { countChoices } from "@/lib/practice/select";

type Props = { code: string; title: string; available: number };

export function CountPicker({ code, title, available }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
      <Link
        href="/#topik"
        className="flex min-h-11 items-center gap-2 self-start rounded-md text-sm text-slate-700 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ArrowLeftIcon className="size-4" aria-hidden /> Pilih topik lain
      </Link>
      <div>
        <p className="text-sm font-semibold text-primary">Latihan</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted-foreground">{available} soal tersedia. Mau kerjakan berapa?</p>
      </div>
      <ul className="flex flex-col gap-3">
        {countChoices(available).map((count) => (
          <li key={count}>
            <Link
              href={`/latihan/${code}?jumlah=${count}`}
              className="flex min-h-14 items-center justify-between rounded-xl border px-5 font-semibold transition-colors outline-none hover:border-primary hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {count === available ? `Semua (${count} soal)` : `${count} soal`}
              <ArrowRightIcon className="size-4 text-primary" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">Tanpa timer. Urutan soal diacak setiap kali mulai.</p>
    </main>
  );
}
