"use client";

import { cn } from "cn";
import { ArrowLeftIcon, ArrowRightIcon, ClockIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { NumberPanel } from "@/components/quiz/number-panel";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionView } from "@/components/quiz/question-view";
import { QuizActions, QuizLayout } from "@/components/quiz/quiz-layout";
import { QuizTopBar } from "@/components/quiz/top-bar";
import { useQuizKeys } from "@/components/quiz/use-quiz-keys";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import {
  answer,
  finish,
  formatClock,
  timeNotice,
  toCheck,
  warningSeconds,
  workState,
  type Answer,
  type Attempt,
} from "@/lib/tryout/attempt";
import { updateAttempt } from "./attempt-store";
import { useSecondsLeft } from "./use-seconds-left";

export function TryoutSession({ attempt }: { attempt: Attempt }) {
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const left = useSecondsLeft(attempt);

  const { current, answers, paper } = attempt;
  const total = paper.questions.length;
  const question = paper.questions[current];
  const entry = answers[current];
  const last = current === total - 1;
  const answered = answers.filter((item) => item.choice).length;
  const doubts = answers.map((item) => item.doubt);
  const doubtCount = doubts.filter(Boolean).length;
  const pending = toCheck(answers);
  const notice = timeNotice(left, paper.durationSeconds);

  function go(index: number) {
    updateAttempt((latest) => ({ ...latest, current: Math.min(total - 1, Math.max(0, index)) }));
  }

  function change(update: Partial<Answer>) {
    updateAttempt((latest) => answer(latest, current, update, Date.now()));
  }

  function end() {
    updateAttempt((latest) => finish(latest, Date.now()));
  }

  function next() {
    if (last) setConfirming(true);
    else go(current + 1);
  }

  useQuizKeys(
    question.options.map((option) => option.letter),
    (shortcut) => {
      if (shortcut.type === "choose") change({ choice: shortcut.letter });
      else if (shortcut.type === "move") go(current + shortcut.step);
      else next();
    },
    !confirming && !leaving,
  );

  // Waktu habis: tryout ditutup otomatis.
  useEffect(() => {
    if (left === 0) updateAttempt((latest) => finish(latest, Date.now()));
  }, [left]);

  // Soal baru dibaca dari atas.
  useEffect(() => {
    top.current?.closest("main")?.scrollTo({ top: 0 });
  }, [current]);

  return (
    <>
      <QuizLayout
        openLabel={`Daftar soal (${answered}/${total})`}
        topBar={
          <QuizTopBar exitHref="/" onExit={() => setLeaving(true)} title="Tryout" progress={(answered / total) * 100}>
            <span
              role="timer"
              aria-label="Sisa waktu"
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold text-foreground",
                left <= warningSeconds(paper.durationSeconds) && "border-warm bg-warm text-warm-foreground",
              )}
            >
              <ClockIcon className="size-4" aria-hidden /> {formatClock(left)}
            </span>
          </QuizTopBar>
        }
        panel={({ close, overlay }) => (
          <NumberPanel
            states={answers.map(workState)}
            doubts={doubts}
            current={current}
            onSelect={(index) => {
              go(index);
              if (overlay) close();
            }}
            finishLabel="Selesai tryout"
            onFinish={() => {
              if (overlay) close();
              setConfirming(true);
            }}
            onClose={close}
            lastLetter={question.options.at(-1)?.letter}
            enterHint="Simpan / lanjut"
          />
        )}
      >
        <div ref={top}>
          {/* Selalu ada, supaya pembaca layar membacakan kalimatnya saat muncul. */}
          <p
            role="status"
            className={notice ? "mb-4 rounded-lg bg-warm-soft px-3 py-2 text-sm text-warm-foreground" : "sr-only"}
          >
            {notice}
          </p>
          <QuestionView number={current + 1} total={total} question={question}>
            <OptionList
              // Tiap soal punya pilihannya sendiri.
              key={question.id}
              options={question.options}
              value={entry.choice}
              onChange={(choice) => change({ choice })}
              twoColumns={question.imageUrl !== null}
            />
            <QuizActions>
              {/* Di HP: tombol utama selebar layar di baris bawah. */}
              <Button
                variant="outline"
                disabled={current === 0}
                onClick={() => go(current - 1)}
                className="max-sm:h-11 max-sm:flex-1"
              >
                <ArrowLeftIcon /> Sebelumnya
              </Button>
              <Button
                variant="outline"
                aria-pressed={entry.doubt}
                onClick={() => change({ doubt: !entry.doubt })}
                className="max-sm:h-11 max-sm:flex-1 aria-pressed:border-warm aria-pressed:bg-warm aria-pressed:text-warm-foreground"
              >
                Ragu-ragu
              </Button>
              <Button
                // Biru hanya bila ada yang disimpan; melewati soal tidak ditonjolkan.
                variant={entry.choice || last ? "default" : "outline"}
                className="ml-auto max-sm:order-last max-sm:h-11 max-sm:w-full"
                onClick={next}
              >
                {last ? "Selesai tryout" : entry.choice ? "Simpan dan lanjutkan" : "Lewati"} <ArrowRightIcon />
              </Button>
            </QuizActions>
          </QuestionView>
        </div>
      </QuizLayout>

      <Dialog open={leaving} onOpenChange={setLeaving}>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Keluar dulu?</DialogTitle>
          <DialogDescription>
            Tryout masih berjalan, sisa <strong className="tabular-nums">{formatClock(left)}</strong>. Waktu tidak
            berhenti kalau kamu keluar.
          </DialogDescription>
          <DialogFooter>
            {/* Ditutup dulu: Next.js menyimpan halaman ini, jadi dialognya tidak boleh ikut tersimpan terbuka. */}
            <Link href="/" onClick={() => setLeaving(false)} className={buttonVariants({ variant: "outline" })}>
              Keluar, nanti kembali
            </Link>
            <Button onClick={() => setLeaving(false)}>Lanjut mengerjakan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Selesaikan tryout?</DialogTitle>
          <DialogDescription>
            {answered === total ? "Semua soal sudah dijawab" : `${total - answered} soal belum dijawab`}
            {doubtCount > 0 && `, ${doubtCount} masih ragu-ragu`}. Sisa waktu{" "}
            <span className="tabular-nums">{formatClock(left)}</span>. Setelah selesai, jawaban tidak bisa diubah.
          </DialogDescription>
          <DialogFooter>
            {pending ? (
              <Button
                variant="outline"
                onClick={() => {
                  go(pending.index);
                  setConfirming(false);
                }}
              >
                {pending.kind === "empty" ? "Lihat yang belum dijawab" : "Lihat yang ragu-ragu"}
              </Button>
            ) : (
              <DialogClose render={<Button variant="outline" />}>Kembali mengerjakan</DialogClose>
            )}
            <Button onClick={end}>Ya, selesai</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
