import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// Potongan yang dipakai bersama kartu "siap mulai" dan kartu hasil.

export type Stat = { icon: LucideIcon; solid: string; soft: string; value: number | string; label: string };

export function StatTiles({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-3 gap-2 sm:gap-3", className)}>
      {stats.map(({ icon: Icon, solid, soft, value, label }) => (
        <li key={label} className={cn("flex flex-col gap-2 rounded-2xl p-3 sm:flex-row sm:items-center sm:gap-3.5 sm:p-4", soft)}>
          <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl text-white sm:size-11", solid)}>
            <Icon className="size-5 sm:size-5.5" aria-hidden />
          </span>
          <p>
            <span className="block text-2xl leading-tight font-extrabold tabular-nums sm:text-[28px]">{value}</span>
            <span className="block text-xs text-slate-600">{label}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}

export type IconItem = { icon: LucideIcon; tone: string; text: string };

/** Daftar keterangan dua kolom, tiap baris dengan ikonnya. */
export function IconList({ items, className }: { items: IconItem[]; className?: string }) {
  return (
    <ul className={cn("grid gap-x-5 gap-y-2.5 border-t pt-4 text-[13px] text-slate-700 sm:grid-cols-2", className)}>
      {items.map(({ icon: Icon, tone, text }) => (
        <li key={text} className="flex items-center gap-2.5">
          <span className={cn("flex size-7.5 shrink-0 items-center justify-center rounded-[9px]", tone)}>
            <Icon className="size-4" aria-hidden />
          </span>
          {text}
        </li>
      ))}
    </ul>
  );
}

/** Sisi kartu berwarna gelap, tempat angka utama dan tombolnya. */
export function NightPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center gap-3 overflow-hidden bg-linear-150 from-[#111a3a] to-[#312e81] p-6 text-center text-white",
        className,
      )}
    >
      <span className="absolute -top-30 -right-28 size-64 rounded-full bg-blue-400/35 blur-3xl" aria-hidden />
      <span className="absolute -bottom-30 -left-28 size-56 rounded-full bg-violet-400/35 blur-3xl" aria-hidden />
      {children}
    </div>
  );
}

/** Tombol utama di sisi gelap. */
export const nightButtonClass = "relative w-full rounded-full bg-warm font-bold text-[#422006] hover:bg-warm/90 focus-visible:ring-white/60";
