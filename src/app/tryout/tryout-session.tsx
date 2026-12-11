"use client";

import { cn } from "cn";
import { ArrowLeftIcon, ArrowRightIcon, ClockIcon } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { NumberPanel } from "@/components/quiz/number-panel";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionView } from "@/components/quiz/question-view";
import { QuizLayout } from "@/components/quiz/quiz-layout";
import { QuizTopBar } from "@/components/quiz/top-bar";
import { useQuizKeys } from "@/components/quiz/use-quiz-keys";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { answer, finish, formatClock, secondsLeft, workState, type Answer, type Attempt } from "@/lib/tryout/attempt";
import { updateAttempt } from "./attempt-store";

const WARNING_SECONDS = 5 * 60;

// Jam diperiksa berkala, dan sekali lagi saat tab kembali dibuka.
function subscribeClock(tick: () => void) {
  const timer = setInterval(tick, 500);
  document.addEventListener("visibilitychange", tick);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}

export function TryoutSession({ attempt }: { attempt: Attempt }) {
  const [confirming, setConfirming] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  // Dihitung dari jam berakhir, jadi tetap benar setelah laptop tidur atau halaman dimuat ulang.
  const left = useSyncExternalStore(
    subscribeClock,
    () => secondsLeft(attempt, Date.now()),
    () => attempt.paper.durationSeconds,
  );

  const { current, answers, paper } = attempt;
  const total = paper.questions.length;
  const question = paper.questions[current];
  const entry = answers[current];
  const last = current === total - 1;
  const answered = answers.filter((item) => item.choice).length;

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
    !confirming,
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
          <QuizTopBar exitHref="/" title="Tryout" progress={(answered / total) * 100}>
            <span
              role="timer"
              aria-label="Sisa waktu"
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold text-foreground",
                left <= WARNING_SECONDS && "border-warm bg-warm text-warm-foreground",
              )}
            >
              <ClockIcon className="size-4" aria-hidden /> {formatClock(left)}
            </span>
          </QuizTopBar>
        }
        panel={({ close, overlay }) => (
          <NumberPanel
            states={answers.map(workState)}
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
          <QuestionView number={current + 1} total={total} question={question}>
            <OptionList
              // Tiap soal punya pilihannya sendiri.
              key={question.id}
              options={question.options}
              value={entry.choice}
              onChange={(choice) => change({ choice })}
              twoColumns={question.imageUrl !== null}
            />
            <div className="mt-2 flex flex-wrap gap-3 border-t pt-4">
              {/* Di HP: dua tombol sejajar, tombol utama selebar layar di bawahnya. */}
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
              <Button className="ml-auto max-sm:h-11 max-sm:w-full" onClick={next}>
                {last ? "Selesai tryout" : entry.choice ? "Simpan dan lanjutkan" : "Lewati"} <ArrowRightIcon />
              </Button>
            </div>
          </QuestionView>
        </div>
      </QuizLayout>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Selesaikan tryout?</DialogTitle>
          <DialogDescription>
            {answered === total
              ? "Semua soal sudah dijawab."
              : `Masih ada ${total - answered} soal yang belum dijawab.`}{" "}
            Setelah selesai, jawaban tidak bisa diubah.
          </DialogDescription>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Kembali mengerjakan</DialogClose>
            <Button onClick={end}>Ya, selesai</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
