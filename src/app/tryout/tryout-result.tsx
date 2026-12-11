"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { ScoreBoxes } from "@/components/quiz/score-boxes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { grade, type Attempt } from "@/lib/tryout/attempt";
import { gradeTryout } from "./actions";
import { saveAttempt, updateAttempt } from "./attempt-store";

export function TryoutResult({ attempt, onReview }: { attempt: Attempt; onReview: () => void }) {
  const [failure, setFailure] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const graded = attempt.results !== null;
  const title = attempt.finishedAt === attempt.endsAt ? "Waktu habis" : "Tryout selesai";

  const readRequest = useEffectEvent(() => ({
    endsAt: attempt.endsAt,
    ids: attempt.paper.questions.map((question) => question.id),
  }));

  // Kunci diminta ke server; jawaban sudah terkunci dan tersimpan di browser.
  useEffect(() => {
    if (graded) return;
    const { endsAt, ids } = readRequest();
    gradeTryout(ids).then(
      (response) => {
        if (!response.ok) return setFailure(response.message);
        updateAttempt((latest) =>
          latest.endsAt === endsAt && !latest.results ? { ...latest, results: response.results } : latest,
        );
      },
      () => setFailure("Koneksi terputus."),
    );
  }, [graded, tries]);

  function retry() {
    setFailure(null);
    setTries((count) => count + 1);
  }

  // Kirim ulang sendiri begitu internet tersambung lagi.
  const onOnline = useEffectEvent(retry);
  useEffect(() => {
    const listener = () => onOnline();
    window.addEventListener("online", listener);
    return () => window.removeEventListener("online", listener);
  }, []);

  // Pembaca layar dan keyboard langsung berada di hasil.
  useEffect(() => heading.current?.focus(), [graded]);

  const result = graded ? grade(attempt) : null;
  const withdrawn = result ? attempt.paper.questions.length - (result.correct + result.wrong + result.empty) : 0;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12 text-center">
      <div>
        <p className="text-sm font-semibold text-primary">Tryout</p>
        <h1 ref={heading} tabIndex={-1} className="mt-2 text-3xl font-extrabold tracking-tight outline-none">
          {title}
        </h1>
        {result && (
          <p className="mt-4 text-muted-foreground">
            Nilai <span className="block text-6xl font-extrabold text-foreground tabular-nums">{result.score}</span> dari{" "}
            {result.maxScore}
          </p>
        )}
      </div>

      {!result ? (
        failure ? (
          <div className="flex flex-col gap-3">
            <p role="alert" className="text-muted-foreground">
              {failure} Jawabanmu tersimpan.
            </p>
            <Button onClick={retry}>Kirim ulang</Button>
            <Link href="/" className={buttonVariants({ variant: "ghost" })}>
              Ke beranda
            </Link>
          </div>
        ) : (
          <p role="status" className="text-muted-foreground">
            Menghitung nilai...
          </p>
        )
      ) : (
        <>
          <ScoreBoxes correct={result.correct} wrong={result.wrong} empty={result.empty} emptyLabel="Kosong" />
          {withdrawn > 0 && (
            <p className="text-sm text-muted-foreground">{withdrawn} soal sudah ditarik, jadi tidak dihitung.</p>
          )}

          <div className="flex flex-col gap-3">
            <Button onClick={onReview}>Lihat pembahasan</Button>
            <Button variant="outline" onClick={() => saveAttempt(null)}>
              Tryout lagi
            </Button>
            <Link href="/" className={buttonVariants({ variant: "ghost" })}>
              Ke beranda
            </Link>
          </div>

          <section className="border-t pt-5 text-left">
            <h2 className="text-sm font-semibold">Hasil per topik</h2>
            <ul className="mt-3 flex flex-col gap-3">
              {result.topics.map((topic) => (
                <li key={topic.code} className="flex flex-col gap-1.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <span>{topic.name}</span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {topic.correct} dari {topic.total} benar
                    </span>
                  </div>
                  <Progress value={(topic.correct / topic.total) * 100} aria-label={`Benar di ${topic.name}`} />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
