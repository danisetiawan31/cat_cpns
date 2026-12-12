import { cn } from "cn";
import type { Ref } from "react";

import { topicTone } from "@/components/home/topic-card";
import { getTopicInfo } from "@/lib/topics";

type Props = { code: string; heading: string; note: string; headingRef?: Ref<HTMLHeadingElement> };

/** Judul halaman latihan, didahului ikon topiknya. */
export function PageTitle({ code, heading, note, headingRef }: Props) {
  const Icon = getTopicInfo(code, heading).icon;

  return (
    <div className="flex items-center gap-3.5">
      <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-[14px]", topicTone(code).soft)}>
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="min-w-0">
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold tracking-tight outline-none md:text-[28px]">
          {heading}
        </h1>
        <p className="text-sm text-slate-600">{note}</p>
      </div>
    </div>
  );
}
