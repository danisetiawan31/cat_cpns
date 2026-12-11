import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";

const tones = [
  "from-blue-500 to-blue-600",
  "from-violet-500 to-violet-700",
  "from-cyan-500 to-cyan-700",
  "from-amber-500 to-amber-600",
];

type Props = {
  code: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Urutan kartu; warna ikon berputar mengikutinya. */
  index: number;
  /** null berarti topik belum punya soal. */
  href: string | null;
  /** Jumlah soal yang tersedia. */
  count?: number;
};

const frame = "relative flex h-full flex-col gap-1 rounded-2xl border p-5";

export function TopicCard({ code, title, description, icon: Icon, index, href, count }: Props) {
  if (!href) {
    return (
      <div className={cn(frame, "bg-muted")}>
        <span className="mb-3 size-12 rounded-xl bg-secondary" aria-hidden />
        <h3 className="font-bold text-muted-foreground">{title}</h3>
        <p className="text-[13px] text-muted-foreground">Belum ada soal</p>
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        frame,
        "bg-card shadow-[0_12px_30px_-18px_rgb(15_23_42/0.25)] transition outline-none hover:-translate-y-0.5 hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transform-none",
      )}
    >
      <Badge className="absolute top-4 right-4 bg-primary-soft font-semibold text-slate-600">{code}</Badge>
      <span
        className={cn(
          "mb-3 flex size-12 items-center justify-center rounded-xl bg-linear-to-br text-white",
          tones[index % tones.length],
        )}
      >
        <Icon className="size-6" aria-hidden />
      </span>
      <h3 className="font-bold">{title}</h3>
      <p className="text-[13px] text-muted-foreground">{description}</p>
      {count !== undefined && <p className="mt-auto pt-3 text-xs font-semibold text-primary">{count} soal</p>}
    </Link>
  );
}
