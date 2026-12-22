import { cn } from "cn";
import { CheckIcon } from "lucide-react";

import type { Tone } from "@/lib/questions/admin-list";

// Di berkas tanpa "use client", supaya bisa dipakai komponen server dan klien.
export const navItemClass = "flex min-h-11 items-center gap-3 rounded-[14px] px-3.5 text-sm";

export const toneClass: Record<Tone, string> = {
  twk: "bg-tint-blue text-ink-blue",
  tiu: "bg-tint-lavender text-ink-lavender",
  tkp: "bg-tint-peach text-ink-peach",
  skb: "bg-tint-sky text-ink-sky",
};

/** Kotak kode topik, berwarna menurut kelompoknya. */
export function TopicTile({ code, tone, className }: { code: string; tone: Tone; className?: string }) {
  return (
    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-[14px] text-[13px] font-bold", toneClass[tone], className)}>
      {code}
    </span>
  );
}

export function StatusChip({ verified }: { verified: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap",
        verified ? "bg-tint-mint text-ink-mint" : "bg-tint-butter text-ink-butter",
      )}
    >
      {verified && <CheckIcon className="size-3 stroke-3" aria-hidden />}
      {verified ? "Terverifikasi" : "Draf"}
    </span>
  );
}
