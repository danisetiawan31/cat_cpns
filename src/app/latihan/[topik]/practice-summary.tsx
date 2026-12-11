"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { ScoreBoxes } from "@/components/quiz/score-boxes";
import { Button, buttonVariants } from "@/components/ui/button";

type Props = {
  title: string;
  correct: number;
  checked: number;
  total: number;
  score: number;
  correctScore: number;
  restarting: boolean;
  onBack: () => void;
  onRestart: () => void;
};

export function PracticeSummary(props: Props) {
  const { title, correct, checked, total, score, correctScore, restarting, onBack, onRestart } = props;
  const heading = useRef<HTMLHeadingElement>(null);
  const unanswered = total - checked;

  // Pembaca layar dan keyboard langsung berada di hasil.
  useEffect(() => heading.current?.focus(), []);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12 text-center">
      <div>
        <p className="text-sm font-semibold text-primary">Latihan selesai · {title}</p>
        <h1 ref={heading} tabIndex={-1} className="mt-2 text-3xl font-extrabold tracking-tight outline-none">
          {correct} dari {total} benar
        </h1>
        <p className="mt-2 text-muted-foreground">
          Nilai {score} dari {total * correctScore}
        </p>
      </div>

      <ScoreBoxes correct={correct} wrong={checked - correct} empty={unanswered} emptyLabel="Belum" />

      <div className="flex flex-col gap-3">
        <Button disabled={restarting} onClick={onRestart}>
          {restarting ? "Menyiapkan soal..." : "Ulangi latihan"}
        </Button>
        <Button variant="outline" onClick={onBack}>
          {unanswered > 0 ? "Lanjutkan mengerjakan" : "Lihat jawaban dan pembahasan"}
        </Button>
        <Link href="/#topik" className={buttonVariants({ variant: "ghost" })}>
          Pilih topik lain
        </Link>
      </div>
    </main>
  );
}
