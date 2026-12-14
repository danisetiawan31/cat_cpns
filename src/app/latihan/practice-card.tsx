import { cn } from "cn";
import Link from "next/link";

import { cardClass } from "@/components/card";
import { topicTone } from "@/components/home/topic-card";
import type { Topic } from "@/lib/practice/types";
import { getTopicInfo } from "@/lib/topics";

const frame = "flex h-full flex-col gap-3.5 p-3.5 sm:p-4.5";

/** Kartu topik di halaman Latihan: jumlah soal menonjol dan tombol "Latih" bila sudah ada soal. */
export function PracticeCard({ topic }: { topic: Topic }) {
  const { title, description, icon: Icon } = getTopicInfo(topic.code, topic.name);
  const tone = topicTone(topic.code);
  const ready = topic.available > 0;

  const content = (
    <>
      <span className="flex flex-wrap items-start justify-between gap-2">
        <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-[14px]", ready ? tone.solid : tone.soft)} aria-hidden>
          <Icon className="size-6" />
        </span>
        {ready ? (
          <span className="text-right">
            <span className={cn("block text-[30px] leading-none font-extrabold tabular-nums", tone.soft, "bg-transparent")}>
              {topic.available}
            </span>
            <span className="block text-xs text-slate-600">soal</span>
          </span>
        ) : (
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-slate-600 sm:px-3">
            <span className="sm:hidden">Menyusul</span>
            <span className="max-sm:hidden">Soal menyusul</span>
          </span>
        )}
      </span>
      <span>
        <h3 className="text-[17px] leading-snug font-extrabold">{title}</h3>
        <span className="block text-[13px] leading-snug text-slate-600">{description}</span>
      </span>
      {ready && (
        <span className={cn("mt-auto flex h-9 items-center justify-center rounded-full text-[13px] font-bold", tone.solid)}>Latih</span>
      )}
    </>
  );

  if (!ready) return <div className={cn(cardClass, frame)}>{content}</div>;

  return (
    <Link
      href={`/latihan/${topic.code}`}
      className={cn(
        cardClass,
        frame,
        tone.card,
        "transition outline-none hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transform-none",
      )}
    >
      {content}
    </Link>
  );
}

export function PracticeGrid({ topics }: { topics: Topic[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 md:gap-3.5 lg:grid-cols-3">
      {topics.map((topic) => (
        <li key={topic.code}>
          <PracticeCard topic={topic} />
        </li>
      ))}
    </ul>
  );
}
