import { cn } from "cn";
import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/logo";
import { showHash } from "./use-hash";

const linkClass =
  "flex min-h-11 items-center rounded-md text-sm outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50";

/** Kerangka halaman tryout di luar layar soal: navigasi di atas, isi di bawahnya. */
export function BrandPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-muted">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-282 items-center gap-4 px-4 sm:gap-7 sm:px-6">
          <Link href="/" className={cn(linkClass, "mr-auto")}>
            <Logo />
          </Link>
          <Link href="/" className={cn(linkClass, "text-muted-foreground max-sm:hidden")}>
            Beranda
          </Link>
          <Link href="/#topik" className={cn(linkClass, "text-muted-foreground")}>
            Latihan
          </Link>
          <Link
            href="/tryout"
            aria-current="page"
            onClick={(event) => {
              // Di halaman ini layar diatur oleh tanda # di alamat, bukan oleh router.
              event.preventDefault();
              if (window.location.hash) showHash("");
            }}
            className={cn(linkClass, "font-bold")}
          >
            Tryout
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-282 flex-1 flex-col gap-5 px-4 py-6 sm:px-6 md:py-7">{children}</main>
    </div>
  );
}

/** Kotak putih untuk satu kelompok informasi. */
export const panelClass = "rounded-xl border bg-background p-4 sm:p-5";
