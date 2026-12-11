import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

export function ClosingCta() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 md:px-6">
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-linear-to-br from-[#1d6fe0] via-[#2f46cf] to-[#6d43e0] px-6 py-14 text-center text-white">
        <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Satu soal hari ini lebih baik daripada nol.</h2>
        <p className="text-white/85">Tidak perlu daftar. Buka, pilih topik, kerjakan.</p>
        <Link
          href="#topik"
          className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-blue-700 outline-none hover:bg-blue-50 focus-visible:ring-3 focus-visible:ring-white/60"
        >
          Mulai sekarang <ArrowRightIcon className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
