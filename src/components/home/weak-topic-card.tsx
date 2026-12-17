"use client";

import { cn } from "cn";
import Link from "next/link";

import { useAttempt } from "@/app/tryout/attempt-store";
import { floatShadow } from "@/components/card";
import { topicTone } from "@/components/home/topic-card";
import { MAIN_TEST_TYPE } from "@/lib/config";
import { getTopicInfo } from "@/lib/topics";
import { grade, weakestTopics } from "@/lib/tryout/attempt";

const example = { code: "P04", name: "Infrastruktur TI", correct: 2, total: 8 };
const segments = 8;

const frame = "block w-full -rotate-2 rounded-[1.125rem] border border-slate-200 bg-white px-4 py-3.5";

/** Topik terlemah dari tryout terakhir di browser ini; bila belum ada, contoh yang diberi tanda. */
export function WeakTopicCard() {
  const attempt = useAttempt(MAIN_TEST_TYPE);
  const weakest = attempt?.results ? weakestTopics(grade(attempt).topics, 1)[0] : undefined;
  const topic = weakest ?? example;
  const { icon: Icon } = getTopicInfo(topic.code, topic.name);
  const tone = topicTone(topic.code);
  const filled = Math.round((topic.correct / topic.total) * segments);

  const content = (
    <>
      <span className="flex items-center gap-2.5">
        <span className={cn("flex size-8.5 shrink-0 items-center justify-center rounded-[0.625rem]", tone.solid)} aria-hidden>
          <Icon className="size-4.5" />
        </span>
        <span>
          <span className="block text-[11px] text-slate-600">{weakest ? "Topik terlemahmu" : "Topik terlemah (contoh)"}</span>
          <span className="block text-sm font-extrabold">{topic.name}</span>
        </span>
      </span>
      <span className="mt-2.5 mb-1.5 flex gap-1" aria-hidden>
        {Array.from({ length: segments }, (_, index) => (
          <span key={index} className={cn("h-1.75 flex-1 rounded-full", index < filled ? tone.solid : "bg-slate-200")} />
        ))}
      </span>
      <span className="block text-xs text-slate-600">
        {topic.correct} dari {topic.total} benar, latih dulu
      </span>
    </>
  );

  if (!weakest) return <div className={cn(frame, floatShadow)}>{content}</div>;

  return (
    <Link
      href={`/latihan/${topic.code}`}
      className={cn(frame, floatShadow, "outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50")}
    >
      {content}
    </Link>
  );
}
