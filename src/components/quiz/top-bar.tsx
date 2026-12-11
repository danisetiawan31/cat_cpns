import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Progress } from "@/components/ui/progress";

type Props = {
  exitHref: string;
  title: ReactNode;
  /** 0 sampai 100. */
  progress: number;
  /** Isi pojok kanan: nomor soal atau timer. */
  children?: ReactNode;
};

export function QuizTopBar({ exitHref, title, progress, children }: Props) {
  return (
    <header className="shrink-0">
      <div className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-3 px-4 md:grid-cols-[1fr_auto_1fr] md:px-8">
        <Link
          href={exitHref}
          className="flex min-h-11 items-center gap-2 justify-self-start rounded-md text-sm text-slate-700 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeftIcon className="size-4" aria-hidden /> Keluar
        </Link>
        <p className="truncate text-center text-sm font-semibold">{title}</p>
        <div className="justify-self-end text-sm text-muted-foreground tabular-nums">{children}</div>
      </div>
      <Progress
        value={progress}
        aria-label="Kemajuan"
        className="gap-0 **:data-[slot=progress-track]:h-[3px] **:data-[slot=progress-track]:rounded-none **:data-[slot=progress-track]:bg-secondary"
      />
    </header>
  );
}
