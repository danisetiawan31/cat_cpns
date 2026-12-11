import { cn } from "cn";
import { ArrowRightIcon, CheckIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";

type Props = {
  tone: "primary" | "dark";
  icon: LucideIcon;
  title: string;
  subtitle: string;
  points: string[];
  actionLabel: string;
  /** null berarti belum tersedia; tombolnya nonaktif. */
  href: string | null;
};

const action = "mt-auto inline-flex h-11 items-center gap-2 self-start rounded-xl px-5 text-sm font-semibold";

export function ModeCard({ tone, icon: Icon, title, subtitle, points, actionLabel, href }: Props) {
  return (
    <div
      className={cn(
        "relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl bg-linear-to-br p-8 text-white shadow-[0_24px_48px_-24px_rgb(30_27_75/0.5)]",
        tone === "primary" ? "from-[#2563eb] to-[#4f46e5]" : "from-[#1e1b4b] to-[#312e81]",
      )}
    >
      <span className="absolute -top-16 -right-16 size-48 rounded-full bg-white/10" aria-hidden />
      <span className="flex size-12 items-center justify-center rounded-xl bg-white/15">
        <Icon className="size-6" aria-hidden />
      </span>
      <div>
        <h3 className="text-2xl font-bold">{title}</h3>
        <p className="text-sm text-white/80">{subtitle}</p>
      </div>
      <ul className="mb-4 flex flex-col gap-2.5 text-sm">
        {points.map((point) => (
          <li key={point} className="flex items-center gap-2.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white/20">
              <CheckIcon className="size-3.5" aria-hidden />
            </span>
            {point}
          </li>
        ))}
      </ul>
      {href ? (
        <Link
          href={href}
          className={cn(action, "bg-white text-blue-700 outline-none hover:bg-blue-50 focus-visible:ring-3 focus-visible:ring-white/60")}
        >
          {actionLabel} <ArrowRightIcon className="size-4" aria-hidden />
        </Link>
      ) : (
        <span className={cn(action, "bg-white/15 text-white/80")} aria-disabled="true">
          {actionLabel}
        </span>
      )}
    </div>
  );
}
