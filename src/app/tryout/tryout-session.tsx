"use client";

import { cn } from "cn";
import { ClockIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { DoubtButton } from "@/components/quiz/doubt-button";
import { NumberPanel } from "@/components/quiz/number-panel";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionView } from "@/components/quiz/question-view";
import { KeyboardHint, QuizActions, QuizLayout } from "@/components/quiz/quiz-layout";
import { QuizTopBar } from "@/components/quiz/top-bar";
import { useQuizKeys } from "@/components/quiz/use-quiz-keys";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import {
  answer,
  finish,
  formatClock,
  paceLabel,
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
  const pace = paceLabel(left, total - answered);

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
          <QuizTopBar exitHref="/" onExit={() => setLeaving(true)} title="Tryout SKB" progress={(answered / total) * 100}>
            <div className="flex items-center gap-3.5">
              {pace && <span className="text-[13px] max-lg:hidden">{pace}</span>}
              <span
                role="timer"
                aria-label="Sisa waktu"
                className={cn(
                  "flex h-9.5 items-center gap-2 rounded-lg border bg-muted px-3 text-lg font-bold text-foreground",
                  left <= warningSeconds(paper.durationSeconds) && "border-warm bg-warm text-warm-foreground",
                )}
              >
                <ClockIcon className="size-4" aria-hidden /> {formatClock(left)}
              </span>
            </div>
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
            finishLabel="Selesaikan ujian"
            onFinish={() => {
              if (overlay) close();
              setConfirming(true);
            }}
            onClose={close}
            note={
              answered === total ? "Semua soal sudah dijawab." : `Masih ada ${total - answered} soal yang belum dijawab.`
            }
          />
        )}
      >
        <div ref={top} className="flex flex-1 flex-col">
          {/* Selalu ada, supaya pembaca layar membacakan kalimatnya saat muncul. */}
          <p
            role="status"
            className={notice ? "mb-4 rounded-lg bg-warm-soft px-3 py-2 text-sm text-warm-foreground" : "sr-only"}
          >
            {notice}
          </p>
          <QuestionView
            number={current + 1}
            total={total}
            question={question}
            topic={question.topicName}
            actions={
              <>
                <QuizActions>
                  {/* Di HP: tombol utama selebar layar di baris bawah. */}
                  <Button variant="outline" disabled={current === 0} onClick={() => go(current - 1)} className="max-sm:flex-1">
                    Sebelumnya
                  </Button>
                  <DoubtButton checked={entry.doubt} onToggle={() => change({ doubt: !entry.doubt })} />
                  <Button className="ml-auto min-w-30 max-sm:order-last max-sm:w-full" onClick={next}>
                    {last ? "Simpan dan lanjut" : "Lanjut"}
                  </Button>
                </QuizActions>
                <KeyboardHint>
                  tekan A sampai {question.options.at(-1)?.letter} untuk memilih, Enter untuk lanjut.
                </KeyboardHint>
              </>
            }
          >
            <OptionList
              // Tiap soal punya pilihannya sendiri.
              key={question.id}
              options={question.options}
              value={entry.choice}
              onChange={(choice) => change({ choice })}
              twoColumns={question.imageUrl !== null}
              savedMark
            />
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
