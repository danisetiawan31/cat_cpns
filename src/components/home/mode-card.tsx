import { cn } from "cn";
import { ArrowRightIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { cardClass } from "@/components/card";

type Props = {
  icon: LucideIcon;
  /** Warna kotak ikon. */
  tile: string;
  title: string;
  subtitle: string;
  rows: { label: string; value: string }[];
  actionLabel: string;
  href: string;
  variant: "outline" | "solid";
};

export function ModeCard({ icon: Icon, tile, title, subtitle, rows, actionLabel, href, variant }: Props) {
  return (
    <div className={cn(cardClass, "flex flex-col px-5 py-5 sm:px-6")}>
      <div className="mb-3.5 flex items-center gap-3">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl text-white", tile)} aria-hidden>
          <Icon className="size-5" />
        </span>
        <div>
          <h3 className="text-base leading-tight font-extrabold">{title}</h3>
          <p className="text-xs text-slate-600">{subtitle}</p>
        </div>
      </div>
      <dl className="flex-1">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 border-t py-2.75 text-sm">
            <dt className="text-slate-600">{row.label}</dt>
            <dd className="text-right font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t pt-4">
        <Link
          href={href}
          className={cn(
            "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-primary px-5 text-[13px] font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:h-10 md:w-auto",
            variant === "outline" ? "text-blue-700 hover:bg-primary-soft" : "bg-primary text-primary-foreground hover:bg-primary/85",
          )}
        >
          {actionLabel} <ArrowRightIcon className="size-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
