"use client";

import { cn } from "cn";
import { CheckIcon, MinusIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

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

  const counts = [
    { label: "Benar", value: correct, icon: CheckIcon, tone: "text-success" },
    { label: "Salah", value: checked - correct, icon: XIcon, tone: "text-destructive" },
    { label: "Belum", value: unanswered, icon: MinusIcon, tone: "text-muted-foreground" },
  ];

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

      <dl className="grid grid-cols-3 gap-2">
        {counts.map((item) => (
          <div key={item.label} className="flex flex-col-reverse items-center gap-1 rounded-xl border px-2 py-3">
            <dt className={cn("flex items-center gap-1 text-xs font-semibold", item.tone)}>
              <item.icon className="size-3.5 shrink-0" aria-hidden /> {item.label}
            </dt>
            <dd className="text-2xl font-bold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>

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
