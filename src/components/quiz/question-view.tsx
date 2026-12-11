"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { ZoomableImage } from "@/components/quiz/zoomable-image";
import type { PublicQuestion } from "@/lib/practice/types";

type Props = {
  number: number;
  total: number;
  question: PublicQuestion;
  /** Nama topik soal, bila diketahui. */
  topic?: string;
  /** Opsi jawaban dan apa pun di bawahnya, di dalam kotak soal. */
  children: ReactNode;
  /** Baris tombol, di bawah kotak soal. */
  actions: ReactNode;
};

export function QuestionView({ number, total, question, topic, children, actions }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Fokus pindah ke judul setiap soal berganti, supaya pembaca layar membacakannya.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [question.id]);

  return (
    <article className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-xl border bg-background p-4 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b pb-3">
          <h1 ref={heading} tabIndex={-1} className="text-sm font-bold outline-none">
            Soal {number} dari {total}
          </h1>
          {topic && <p className="text-[13px] text-muted-foreground">Topik: {topic}</p>}
        </div>
        <p className="text-lg leading-snug font-semibold break-words whitespace-pre-line sm:text-xl sm:leading-snug">
          {question.body}
        </p>
        {question.imageUrl && <ZoomableImage src={question.imageUrl} alt={`Gambar soal ${number}`} />}
        {children}
      </div>
      {actions}
    </article>
  );
}
