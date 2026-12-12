"use client";

import type { ReactNode } from "react";

import { SiteHeader } from "@/components/home/site-header";
import { showHash } from "./use-hash";

/** Kerangka halaman tryout dan latihan di luar layar soal: navbar di atas, isi di bawahnya. */
export function BrandPage({ children, current = "/tryout" }: { children: ReactNode; current?: "/tryout" | "/latihan" }) {
  return (
    <div className="flex flex-1 flex-col bg-muted">
      <SiteHeader
        current={current}
        // Di halaman tryout layar diatur oleh tanda # di alamat, bukan oleh router.
        onCurrentClick={
          current === "/tryout"
            ? () => {
                if (window.location.hash) showHash("");
              }
            : undefined
        }
      />
      <main className="mx-auto flex w-full max-w-284 flex-1 flex-col gap-5 px-4 py-6 md:py-7">{children}</main>
    </div>
  );
}

/** Kotak putih untuk satu kelompok informasi. */
export const panelClass = "rounded-xl border bg-background p-4 sm:p-5";

