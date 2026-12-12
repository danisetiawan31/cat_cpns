import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

type Props = {
  tone: "primary" | "dark";
  icon: LucideIcon;
  title: string;
  subtitle: string;
  rows: { label: string; value: string }[];
  actionLabel: string;
  href: string;
};

export function ModeCard({ tone, icon: Icon, title, subtitle, rows, actionLabel, href }: Props) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[1.25rem] border bg-card">
      <div
        className={cn(
          "flex items-center gap-3 bg-linear-to-br px-5 py-4 text-white",
          tone === "primary" ? "from-[#2563eb] to-[#4f46e5]" : "from-[#111a3a] to-[#312e81]",
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <h3 className="text-lg leading-tight font-extrabold">{title}</h3>
          <p className="text-[13px] text-indigo-100">{subtitle}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-5 pt-1 pb-5">
        <dl>
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4 border-b py-3 text-sm">
              <dt className="text-slate-600">{row.label}</dt>
              <dd className="text-right font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
        <Link
          href={href}
          className={cn(
            "mt-4 flex h-11 items-center justify-center rounded-full border border-primary px-5 text-sm font-semibold md:h-10 md:self-start outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            tone === "primary" ? "text-blue-700 hover:bg-primary-soft" : "bg-primary text-primary-foreground hover:bg-primary/85",
          )}
        >
          {actionLabel}
        </Link>
      </div>
    </div>
  );
}
