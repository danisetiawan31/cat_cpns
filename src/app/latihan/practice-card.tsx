import { cn } from "cn";
import Link from "next/link";

import { cardClass } from "@/components/card";
import { topicTone } from "@/components/home/topic-card";
import type { Topic } from "@/lib/practice/types";
import { getTopicInfo } from "@/lib/topics";

const sizes = {
  regular: {
    frame: "gap-3.5 p-3.5 sm:p-4.5",
    tile: "size-12 rounded-[14px]",
    icon: "size-6",
    count: "text-[30px]",
    title: "text-[17px]",
    action: "h-9",
  },
  compact: {
    frame: "min-h-32 gap-2.5 p-3.5",
    tile: "size-10 rounded-xl",
    icon: "size-5",
    count: "text-2xl",
    title: "text-[15px]",
    action: "h-8",
  },
};

type Size = keyof typeof sizes;

/**
 * Kartu topik di halaman Latihan: jumlah soal menonjol dan tombol "Latih" bila sudah ada soal.
 * `soon`: topik yang memang belum bisa dilatih (bukan sekadar belum ada soalnya) diberi tanda "Segera".
 */
export function PracticeCard({ topic, size = "regular", soon = false }: { topic: Topic; size?: Size; soon?: boolean }) {
  const look = sizes[size];
  const { title, description, icon: Icon } = getTopicInfo(topic.code, topic.name);
  const tone = topicTone(topic.code);
  const ready = topic.available > 0;

  const content = (
    <>
      <span className="flex flex-wrap items-start justify-between gap-2">
        <span className={cn("flex shrink-0 items-center justify-center", look.tile, ready ? tone.solid : tone.soft)} aria-hidden>
          <Icon className={look.icon} />
        </span>
        {ready ? (
          <span className="text-right">
            <span className={cn("block leading-none font-extrabold tabular-nums", look.count, tone.soft, "bg-transparent")}>
              {topic.available}
            </span>
            <span className="block text-xs text-slate-600">soal</span>
          </span>
        ) : soon ? (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 sm:px-3">Segera</span>
        ) : (
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-slate-600 sm:px-3">
            <span className="sm:hidden">Menyusul</span>
            <span className="max-sm:hidden">Soal menyusul</span>
          </span>
        )}
      </span>
      <span>
        <h3 className={cn("leading-snug font-extrabold", look.title)}>{title}</h3>
        <span className="block text-[13px] leading-snug text-slate-600">{description}</span>
      </span>
      {ready && (
        <span className={cn("mt-auto flex items-center justify-center rounded-full text-[13px] font-bold", look.action, tone.solid)}>Latih</span>
      )}
    </>
  );

  const frame = cn("flex h-full flex-col", look.frame);

  if (!ready) return <div className={cn(cardClass, frame, soon && "bg-slate-50")}>{content}</div>;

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

const grids = {
  regular: "grid-cols-2 gap-2.5 md:gap-3.5 lg:grid-cols-3",
  compact: "grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3 lg:grid-cols-4",
};

export function PracticeGrid({ topics, size = "regular", soon = false }: { topics: Topic[]; size?: Size; soon?: boolean }) {
  return (
    <ul className={cn("grid", grids[size])}>
      {topics.map((topic) => (
        <li key={topic.code}>
          <PracticeCard topic={topic} size={size} soon={soon} />
        </li>
      ))}
    </ul>
  );
}
