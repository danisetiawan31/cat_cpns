import { cn } from "cn";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Progress } from "@/components/ui/progress";

type Props = {
  exitHref: string;
  /** Bila diisi, "Keluar" memanggil ini (mis. untuk bertanya dulu) alih-alih langsung pindah. */
  onExit?: () => void;
  title: ReactNode;
  /** Keterangan kecil di bawah judul; disembunyikan di HP. */
  subtitle?: string;
  /** 0 sampai 100: bagian soal yang sudah dikerjakan. Kosongkan bila tidak ada artinya (pembahasan). */
  progress?: number;
  /** Isi pojok kanan: nomor soal atau keadaan ujian. */
  children?: ReactNode;
};

const exitClass =
  "flex min-h-11 items-center gap-2 justify-self-start rounded-md text-sm text-slate-700 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50";

export function QuizTopBar({ exitHref, onExit, title, subtitle, progress, children }: Props) {
  const exitContent = (
    <>
      <ArrowLeftIcon className="size-4" aria-hidden /> Keluar
    </>
  );

  return (
    <header className="shrink-0">
      <div className="grid h-13 grid-cols-[auto_1fr_auto] items-center gap-3 px-4 md:grid-cols-[1fr_auto_1fr] md:px-7">
        {onExit ? (
          <button type="button" onClick={onExit} className={cn(exitClass, "cursor-pointer")}>
            {exitContent}
          </button>
        ) : (
          <Link href={exitHref} className={exitClass}>
            {exitContent}
          </Link>
        )}
        <div className="min-w-0 text-center leading-tight">
          <p className="truncate text-sm font-extrabold">{title}</p>
          {subtitle && <p className="truncate text-xs text-slate-600 max-sm:hidden">{subtitle}</p>}
        </div>
        <div className="justify-self-end text-sm text-muted-foreground tabular-nums">{children}</div>
      </div>
      {progress === undefined ? (
        <div className="h-1 bg-secondary" />
      ) : (
        <Progress
          value={progress}
          aria-label="Kemajuan"
          className="gap-0 **:data-[slot=progress-indicator]:bg-linear-to-r **:data-[slot=progress-indicator]:from-primary **:data-[slot=progress-indicator]:to-[#4f46e5] **:data-[slot=progress-track]:rounded-none **:data-[slot=progress-track]:bg-secondary"
        />
      )}
    </header>
  );
}
