"use client";

import { cn } from "cn";
import { ArrowLeftIcon, ArrowRightIcon, ClockIcon, SaveIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { DoubtButton } from "@/components/quiz/doubt-button";
import { NumberPanel } from "@/components/quiz/number-panel";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionView } from "@/components/quiz/question-view";
import { Key, KeyboardHint, QuizActions, QuizLayout, useListDocked } from "@/components/quiz/quiz-layout";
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
import type { TestTypeCode } from "@/lib/config";
import { SUBJECT } from "@/lib/site";
import { updateAttempt } from "./attempt-store";
import { ClockCard } from "./clock-card";
import { useSecondsLeft } from "./use-seconds-left";

export function TryoutSession({ testType, attempt }: { testType: TestTypeCode; attempt: Attempt }) {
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
  const [, position] = SUBJECT.split(" · ");

  function go(index: number) {
    updateAttempt(testType, (latest) => ({ ...latest, current: Math.min(total - 1, Math.max(0, index)) }));
  }

  function change(update: Partial<Answer>) {
    updateAttempt(testType, (latest) => answer(latest, current, update, Date.now()));
  }

  function end() {
    updateAttempt(testType, (latest) => finish(latest, Date.now()));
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
    if (left === 0) updateAttempt(testType, (latest) => finish(latest, Date.now()));
  }, [testType, left]);

  // Soal baru dibaca dari atas.
  useEffect(() => {
    top.current?.closest("main")?.scrollTo({ top: 0 });
  }, [current]);

  return (
    <>
      <QuizLayout
        openLabel={`Daftar soal (${answered}/${total})`}
        topBar={
          <QuizTopBar
            exitHref="/"
            onExit={() => setLeaving(true)}
            title="Tryout SKB"
            subtitle={position}
            progress={(answered / total) * 100}
          >
            <ExamStatus left={left} duration={paper.durationSeconds} answered={answered} total={total} />
          </QuizTopBar>
        }
        panel={({ close, overlay }) => (
          <NumberPanel
            // Di HP jamnya ada di bar atas.
            header={
              overlay ? null : <ClockCard left={left} duration={paper.durationSeconds} unanswered={total - answered} />
            }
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
          />
        )}
      >
        <div ref={top} className="flex flex-1 flex-col">
          <TimeNotice text={notice} />
          <QuestionView
            number={current + 1}
            total={total}
            question={question}
            topic={{ code: question.topicCode, name: question.topicName }}
            marked={entry.doubt}
            actions={
              <QuizActions>
                {/* Di HP: tombol utama selebar layar di baris bawah. */}
                <Button
                  variant="outline"
                  disabled={current === 0}
                  onClick={() => go(current - 1)}
                  className="rounded-full px-4.5 font-semibold max-sm:flex-1"
                >
                  <ArrowLeftIcon aria-hidden />
                  Sebelumnya
                </Button>
                <DoubtButton checked={entry.doubt} onToggle={() => change({ doubt: !entry.doubt })} />
                <KeyboardHint>
                  <Key>A</Key>–<Key>{question.options.at(-1)?.letter}</Key> memilih, <Key>Enter</Key> lanjut
                </KeyboardHint>
                <Button
                  variant="cta"
                  className="ml-auto min-w-37 rounded-full font-bold max-sm:order-last max-sm:w-full @3xl:ml-0"
                  onClick={next}
                >
                  {last ? "Simpan dan lanjut" : "Lanjut"}
                  <ArrowRightIcon aria-hidden />
                </Button>
              </QuizActions>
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

type StatusProps = { left: number; duration: number; answered: number; total: number };

/** Pojok kanan bar atas. Jamnya pindah ke sini bila daftar soal tidak tampil di samping. */
function ExamStatus({ left, duration, answered, total }: StatusProps) {
  const docked = useListDocked();
  const pace = paceLabel(left, total - answered);

  return (
    <div className="flex items-center gap-3.5">
      {docked ? (
        <span className="flex items-center gap-2 text-[13px] max-lg:hidden">
          <span className="flex size-7 items-center justify-center rounded-[9px] bg-green-50 text-green-700">
            <SaveIcon className="size-3.5" aria-hidden />
          </span>
          Jawaban tersimpan otomatis
        </span>
      ) : (
        pace && <span className="text-[13px] max-lg:hidden">{pace}</span>
      )}
      <span className={cn("text-[13px] font-bold text-foreground", !docked && "max-md:hidden")}>
        {answered} dari {total} dijawab
      </span>
      {!docked && (
        <span
          role="timer"
          aria-label="Sisa waktu"
          className={cn(
            "flex h-9 items-center gap-2 rounded-full border bg-muted px-3.5 text-lg font-bold text-foreground",
            left <= warningSeconds(duration) && "border-warm bg-warm text-warm-foreground",
          )}
        >
          <ClockIcon className="size-4" aria-hidden /> {formatClock(left)}
        </span>
      )}
    </div>
  );
}

// Selalu ada, supaya pembaca layar membacakan kalimatnya saat muncul.
// Saat daftar soal tampil, kalimatnya sudah terlihat di kartu jam.
function TimeNotice({ text }: { text: string | null }) {
  const docked = useListDocked();

  return (
    <p role="status" className={text && !docked ? "rounded-2xl bg-warm-soft px-4 py-2 text-sm text-warm-foreground" : "sr-only"}>
      {text}
    </p>
  );
}
