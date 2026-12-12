import type { ReactNode } from "react";

import { SiteHeader } from "@/components/home/site-header";
import { showHash } from "./use-hash";

/** Kerangka halaman tryout di luar layar soal: navbar di atas, isi di bawahnya. */
export function BrandPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-muted">
      <SiteHeader
        current="/tryout"
        // Di halaman ini layar diatur oleh tanda # di alamat, bukan oleh router.
        onCurrentClick={() => {
          if (window.location.hash) showHash("");
        }}
      />
      <main className="mx-auto flex w-full max-w-284 flex-1 flex-col gap-5 px-4 py-6 md:py-7">{children}</main>
    </div>
  );
}

/** Kotak putih untuk satu kelompok informasi. */
export const panelClass = "rounded-xl border bg-background p-4 sm:p-5";

/** Kartu di pembuka tryout: sudut lebih bulat dan bayangan tipis. */
export const cardClass = "rounded-3xl border border-slate-200 bg-background shadow-[0_24px_48px_-34px_rgb(15_23_42/0.4)]";
