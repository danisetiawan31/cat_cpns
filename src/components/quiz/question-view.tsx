import type { ReactNode } from "react";

import { ZoomableImage } from "@/components/quiz/zoomable-image";
import type { PublicQuestion } from "@/lib/practice/types";

type Props = {
  number: number;
  total: number;
  question: PublicQuestion;
  /** Opsi jawaban dan apa pun di bawahnya. */
  children: ReactNode;
};

export function QuestionView({ number, total, question, children }: Props) {
  return (
    <article className="flex flex-col gap-4">
      <h1 className="text-[13px] font-semibold text-muted-foreground">
        Soal {number} dari {total}
      </h1>
      <p className="text-lg leading-relaxed font-medium break-words whitespace-pre-line">{question.body}</p>
      {question.imageUrl && <ZoomableImage src={question.imageUrl} alt={`Gambar soal ${number}`} />}
      {children}
    </article>
  );
}
