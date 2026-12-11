"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { ScoreBoxes } from "@/components/quiz/score-boxes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { grade, timeUsedLabel, weakestTopics, type Attempt, type ReviewFilter } from "@/lib/tryout/attempt";
import { gradeTryout } from "./actions";
import { saveAttempt, updateAttempt } from "./attempt-store";
import { BrandPage } from "./brand-page";
import { recordScore, useHistory } from "./history-store";
import { showHash } from "./use-hash";

type Props = { attempt: Attempt; onReview: (filter: ReviewFilter) => void };

function formatDate(time: number) {
  return new Date(time).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function TryoutResult({ attempt, onReview }: Props) {
  const [failure, setFailure] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [discarding, setDiscarding] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const history = useHistory();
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

  const record = useEffectEvent(() => recordScore(attempt));
  useEffect(() => {
    if (graded) record();
  }, [graded]);

  function retry() {
    setFailure(null);
    setTries((count) => count + 1);
  }

  // Jalan keluar bila penilaian gagal terus, supaya tryout baru tetap bisa dimulai.
  function discard() {
    setDiscarding(false);
    saveAttempt(null);
    showHash("", "replace");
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
  const weakest = result ? weakestTopics(result.topics) : [];

  return (
    <BrandPage>
      <div className="rounded-2xl bg-linear-to-br from-primary to-[#4f46e5] px-6 py-5 text-center text-white shadow-[0_20px_40px_-20px_rgb(37_99_235/0.7)]">
        <h1 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
          {title}
        </h1>
        {result && (
          <p className="mt-2 text-sm">
            Nilai <span className="block text-6xl font-extrabold tabular-nums">{result.score}</span> dari {result.maxScore} ·
            dikerjakan {timeUsedLabel(attempt)}
          </p>
        )}
      </div>

      {!result ? (
        failure ? (
          <div className="flex flex-col gap-3 text-center">
            <p role="alert" className="text-muted-foreground">
              {failure} Jawabanmu tersimpan.
            </p>
            <Button onClick={retry}>Kirim ulang</Button>
            <Link href="/" className={buttonVariants({ variant: "ghost" })}>
              Ke beranda
            </Link>
            <Button variant="ghost" className="text-destructive" onClick={() => setDiscarding(true)}>
              Buang tryout ini
            </Button>
            <Dialog open={discarding} onOpenChange={setDiscarding}>
              <DialogContent showCloseButton={false}>
                <DialogTitle>Buang tryout ini?</DialogTitle>
                <DialogDescription>
                  Jawabanmu dihapus dan tidak bisa dikembalikan. Setelah itu kamu bisa mulai tryout baru.
                </DialogDescription>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
                  <Button variant="destructive" onClick={discard}>
                    Ya, buang
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          <p role="status" className="text-center text-muted-foreground">
            Menghitung nilai...
          </p>
        )
      ) : (
        <>
          <ScoreBoxes correct={result.correct} wrong={result.wrong} empty={result.empty} emptyLabel="Kosong" />
          {withdrawn > 0 && (
            <p className="text-center text-sm text-muted-foreground">{withdrawn} soal sudah ditarik, jadi tidak dihitung.</p>
          )}

          {weakest.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold">Paling perlu diulang</h2>
              <ul className="mt-2 divide-y rounded-xl border bg-card">
                {weakest.map((topic) => (
                  <li key={topic.code} className="flex items-center justify-between gap-3 py-2 pr-2 pl-4 text-sm">
                    <p>
                      <span className="font-medium">{topic.name}</span>
                      <span className="block text-muted-foreground tabular-nums">
                        {topic.correct} dari {topic.total} benar
                      </span>
                    </p>
                    <Link
                      href={`/latihan/${topic.code}`}
                      aria-label={`Latih topik ${topic.name}`}
                      className={buttonVariants({ variant: "outline", className: "shrink-0" })}
                    >
                      Latih
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex flex-col gap-2">
            {result.wrong > 0 ? (
              <Button onClick={() => onReview("wrong")}>Bahas {result.wrong} soal yang salah</Button>
            ) : result.empty > 0 ? (
              <Button onClick={() => onReview("empty")}>Bahas {result.empty} soal yang kosong</Button>
            ) : (
              <Button onClick={() => onReview("all")}>Lihat pembahasan</Button>
            )}
            <Button variant="outline" onClick={() => showHash("")}>
              Tryout lagi
            </Button>
            <Link href="/" className={buttonVariants({ variant: "ghost" })}>
              Ke beranda
            </Link>
          </div>

          <section className="border-t pt-5">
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

          {history.length > 1 && (
            <section className="border-t pt-5">
              <h2 className="text-sm font-semibold">Riwayat nilai</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {history.map((item) => (
                  <li key={item.endsAt} className="flex justify-between gap-3">
                    <span className="text-muted-foreground">
                      {formatDate(item.finishedAt)}
                      {item.endsAt === attempt.endsAt && " (yang ini)"}
                    </span>
                    <span className="shrink-0 font-medium tabular-nums">
                      {item.score} dari {item.maxScore}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">Lima nilai terakhir, disimpan di browser ini saja.</p>
            </section>
          )}
        </>
      )}
    </BrandPage>
  );
}
