import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";

import { listHref, type ListFilter } from "@/lib/questions/list";

export function FormHeader({ filter, title, children }: { filter: ListFilter; title: string; children?: React.ReactNode }) {
  return (
    <div>
      <Link href={listHref(filter)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-700">
        <ArrowLeftIcon className="size-4" aria-hidden />
        Bank soal
      </Link>
      <div className="flex flex-wrap items-center gap-3.5">
        <h1 className="text-[28px] font-bold tracking-tight">{title}</h1>
        {children}
      </div>
    </div>
  );
}
