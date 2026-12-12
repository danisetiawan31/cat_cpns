import { cn } from "cn";
import Link from "next/link";

import { cardClass } from "@/components/card";
import { topicTone } from "@/components/home/topic-card";
import type { Topic } from "@/lib/practice/types";
import { getTopicInfo, splitTopics } from "@/lib/topics";

const tile = "flex h-full min-w-0 items-center gap-2.5 rounded-[14px] border-[1.5px] px-3 py-2.5";

/** Pindah topik tanpa kembali ke beranda. */
export function TopicSwitcher({ topics, current }: { topics: Topic[]; current: string }) {
  const { core, supplementary } = splitTopics(topics);

  return (
    <section className={cn(cardClass, "p-4 sm:px-6 sm:py-5.5")}>
      <h2 className="text-[15px] font-bold">Latih topik lain</h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[...core, ...supplementary].map((topic) => {
          const { title, icon: Icon } = getTopicInfo(topic.code, topic.name);
          const open = topic.code === current;
          const note = open ? "sedang dibuka" : topic.available > 0 ? `${topic.available} soal` : "belum ada soal";
          const content = (
            <>
              <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-[9px]", topicTone(topic.code).soft)}>
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-bold">{title}</span>
                <span className="block text-xs text-slate-600">{note}</span>
              </span>
            </>
          );

          return (
            <li key={topic.code}>
              {open || topic.available === 0 ? (
                <div
                  aria-current={open ? "page" : undefined}
                  className={cn(tile, open ? "border-primary bg-primary-soft" : "border-slate-200 opacity-55")}
                >
                  {content}
                </div>
              ) : (
                <Link
                  href={`/latihan/${topic.code}`}
                  className={cn(
                    tile,
                    "border-slate-200 outline-none hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50",
                  )}
                >
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
