import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/logo";

/** Halaman di luar layar soal: logo dan warna yang sama dengan beranda. */
export function BrandPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-[linear-gradient(to_bottom,#e0e7ff,#ffffff_24rem)]">
      <header className="mx-auto flex w-full max-w-md items-center justify-between gap-3 px-6 pt-3">
        <Link href="/" className="flex min-h-11 items-center rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <Logo />
        </Link>
        <Link
          href="/"
          className="flex min-h-11 items-center rounded-md text-sm text-slate-700 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Ke beranda
        </Link>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-5">{children}</main>
    </div>
  );
}
