"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { ZoomableImage } from "@/components/quiz/zoomable-image";
import type { PublicQuestion } from "@/lib/practice/types";

type Props = {
  number: number;
  total: number;
  question: PublicQuestion;
  /** Nama topik, ditampilkan di pembahasan. */
  topic?: string;
  /** Opsi jawaban dan apa pun di bawahnya. */
  children: ReactNode;
};

export function QuestionView({ number, total, question, topic, children }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Fokus pindah ke judul setiap soal berganti, supaya pembaca layar membacakannya.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [question.id]);

  return (
    <article className="flex flex-col gap-4">
      <h1 ref={heading} tabIndex={-1} className="text-[13px] font-semibold text-muted-foreground outline-none">
        Soal {number} dari {total}
        {topic && ` · ${topic}`}
      </h1>
      <p className="text-lg leading-relaxed font-medium break-words whitespace-pre-line">{question.body}</p>
      {question.imageUrl && <ZoomableImage src={question.imageUrl} alt={`Gambar soal ${number}`} />}
      {children}
    </article>
  );
}
