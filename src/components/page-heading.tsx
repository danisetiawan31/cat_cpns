import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Judul halaman didahului ikon; `aside` untuk ringkasan singkat di sebelah kanan. */
export function PageHeading({ icon: Icon, title, note, aside }: { icon: LucideIcon; title: string; note: string; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3.5">
      <div className="flex items-center gap-3.5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-primary text-primary-foreground" aria-hidden>
          <Icon className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight md:text-[28px]">{title}</h1>
          <p className="text-sm text-slate-600">{note}</p>
        </div>
      </div>
      {aside}
    </div>
  );
}
