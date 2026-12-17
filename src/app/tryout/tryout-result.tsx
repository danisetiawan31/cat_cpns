"use client";

import { cn } from "cn";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import type { TestTypeCode } from "@/lib/config";
import { SUBJECT } from "@/lib/site";
import { byPointsLost, grade, weakestTopics, type Attempt, type ReviewFilter } from "@/lib/tryout/attempt";
import { gradeTryout } from "./actions";
import { saveAttempt, updateAttempt } from "./attempt-store";
import { BrandPage, panelClass } from "./brand-page";
import { recordScore, useHistory } from "./history-store";
import { AnswerMapCard, ResultSummary } from "./result-cards";
import { StudyCard } from "./side-cards";
import { TopicTable } from "./topic-table";
import { showHash } from "./use-hash";

type Props = { testType: TestTypeCode; attempt: Attempt; onReview: (filter: ReviewFilter, index?: number) => void };

export function TryoutResult({ testType, attempt, onReview }: Props) {
  const [failure, setFailure] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [discarding, setDiscarding] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const history = useHistory(testType);
  const graded = attempt.results !== null;

  const readRequest = useEffectEvent(() => ({
    endsAt: attempt.endsAt,
    ids: attempt.paper.questions.map((question) => question.id),
  }));

  // Kunci diminta ke server; jawaban sudah terkunci dan tersimpan di browser.
  useEffect(() => {
    if (graded) return;
    const { endsAt, ids } = readRequest();
    gradeTryout(testType, ids).then(
      (response) => {
        if (!response.ok) return setFailure(response.message);
        updateAttempt(testType, (latest) =>
          latest.endsAt === endsAt && !latest.results ? { ...latest, results: response.results } : latest,
        );
      },
      () => setFailure("Koneksi terputus."),
    );
  }, [testType, graded, tries]);

  const record = useEffectEvent(() => recordScore(testType, attempt));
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
    saveAttempt(testType, null);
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

  if (!graded) {
    return (
      <BrandPage>
        <div className={cn(panelClass, "mx-auto flex w-full max-w-md flex-col gap-3 text-center")}>
          <h1 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
            {attempt.finishedAt === attempt.endsAt ? "Waktu habis" : "Tryout selesai"}
          </h1>
          {failure ? (
            <>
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
            </>
          ) : (
            <p role="status" className="text-muted-foreground">
              Menghitung nilai...
            </p>
          )}
        </div>
      </BrandPage>
    );
  }

  const result = grade(attempt);
  const missed = result.wrong + result.empty;
  const rows = byPointsLost(result.topics).map((topic) => ({
    code: topic.code,
    name: topic.name,
    score: topic,
    points: { earned: topic.correct * attempt.paper.correctScore, max: topic.total * attempt.paper.correctScore },
  }));
  const weakest = weakestTopics(result.topics, 1)[0];
  const [exam, position] = SUBJECT.split(" · ");

  return (
    <BrandPage>
      <div>
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-extrabold tracking-tight outline-none md:text-[28px]">
          Hasil tryout {exam}
          <span className="sr-only">
            : nilai {result.score} dari {result.maxScore}
          </span>
        </h1>
        <p className="mt-1 text-sm text-slate-600">{position}</p>
      </div>

      <ResultSummary
        attempt={attempt}
        result={result}
        history={history}
        onReview={() => onReview(missed > 0 ? "missed" : "all")}
        onRestart={() => showHash("")}
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22.375rem]">
        <TopicTable
          title="Hasil per topik"
          note="Urut dari yang paling perlu dilatih"
          rows={rows}
          withScore
          weakestCode={weakest?.code}
        />
        <div className="flex flex-col gap-4">
          <AnswerMapCard attempt={attempt} onSelect={(index) => onReview("all", index)} />
          {weakest && <StudyCard topic={weakest} />}
        </div>
      </div>
    </BrandPage>
  );
}
