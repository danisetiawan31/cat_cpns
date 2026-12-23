"use client";

import { cn } from "cn";
import { FlagIcon } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { MathText } from "@/components/math-text";
import { cardClass } from "@/components/card";
import { topicTone } from "@/components/home/topic-card";
import { ZoomableImage } from "@/components/quiz/zoomable-image";
import type { PublicQuestion } from "@/lib/practice/types";
import { getTopicInfo } from "@/lib/topics";

type Props = {
  number: number;
  total: number;
  question: PublicQuestion;
  /** Topik soal, bila diketahui. */
  topic?: { code: string; name: string };
  /** Soal ditandai ragu-ragu. */
  marked?: boolean;
  /** Opsi jawaban dan apa pun di bawahnya, di dalam kotak soal. */
  children: ReactNode;
  /** Baris tombol, di bawah kotak soal. */
  actions: ReactNode;
};

export function QuestionView({ number, total, question, topic, marked = false, children, actions }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Fokus pindah ke judul setiap soal berganti, supaya pembaca layar membacakannya.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [question.id]);

  const Icon = topic && getTopicInfo(topic.code, topic.name).icon;

  return (
    <article className="flex flex-1 flex-col gap-3">
      <div className={cn(cardClass, "flex flex-col gap-3.5 p-4 sm:px-7 sm:pt-4 sm:pb-4.5")}>
        <div className="flex items-center gap-3 border-b pb-3">
          {topic && Icon && (
            <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", topicTone(topic.code).soft)}>
              <Icon className="size-5" aria-hidden />
            </span>
          )}
          <div className="mr-auto min-w-0">
            <h1 ref={heading} tabIndex={-1} className="text-base font-bold outline-none">
              Soal {number} dari {total}
            </h1>
            {topic && <p className="text-xs text-slate-600">{topic.name}</p>}
          </div>
          {marked && (
            <p className="flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-warm-soft px-3 text-xs font-bold text-amber-800">
              <FlagIcon className="size-3.5" aria-hidden />
              <span>
                <span className="max-sm:sr-only">Ditandai </span>ragu-ragu
              </span>
            </p>
          )}
        </div>
        <p className="text-base leading-normal font-normal break-words whitespace-pre-line sm:text-[17px]">
          <MathText text={question.body} />
        </p>
        {question.imageUrl && <ZoomableImage src={question.imageUrl} alt={`Gambar soal ${number}`} />}
        {children}
      </div>
      {actions}
    </article>
  );
}
