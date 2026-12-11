"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState, useTransition } from "react";

import { ExplanationBox } from "@/components/quiz/explanation-box";
import { NumberPanel } from "@/components/quiz/number-panel";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionView } from "@/components/quiz/question-view";
import { QuizLayout } from "@/components/quiz/quiz-layout";
import { QuizTopBar } from "@/components/quiz/top-bar";
import { Button } from "@/components/ui/button";
import type { PublicQuestion } from "@/lib/practice/types";
import { readShortcut } from "@/lib/quiz/keys";
import { cellState, summarize, type Entry } from "@/lib/quiz/session";
import { checkAnswer } from "./actions";
import { PracticeSummary } from "./practice-summary";

type Props = { title: string; questions: PublicQuestion[]; correctScore: number };

// Jawaban hanya hidup di komponen ini; tidak ada yang disimpan di database.
export function PracticeSession({ title, questions, correctScore }: Props) {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>(() =>
    questions.map(() => ({ choice: null, doubt: false, result: null })),
  );
  const [current, setCurrent] = useState(0);
  const [finished, setFinished] = useState(false);
  const [checking, setChecking] = useState<number | null>(null);
  const [failure, setFailure] = useState<{ index: number; message: string } | null>(null);
  const [restarting, startRestart] = useTransition();
  const top = useRef<HTMLDivElement>(null);

  const question = questions[current];
  const entry = entries[current];
  const last = current === questions.length - 1;
  const states = entries.map(cellState);
  const checked = entries.filter((item) => item.result).length;

  function update(index: number, change: Partial<Entry>) {
    setEntries((all) => all.map((item, i) => (i === index ? { ...item, ...change } : item)));
  }

  function go(index: number) {
    setCurrent(Math.min(questions.length - 1, Math.max(0, index)));
  }

  function choose(choice: string) {
    if (entry.result || checking === current) return;
    update(current, { choice });
    setFailure(null);
  }

  async function check() {
    const index = current;
    const { choice, result } = entry;
    if (!choice || result || checking !== null) return;

    setChecking(index);
    setFailure(null);
    try {
      const response = await checkAnswer(questions[index].id, choice);
      if (response.ok) update(index, { result: response.result });
      else setFailure({ index, message: response.message });
    } catch {
      setFailure({ index, message: "Koneksi terputus. Pilihanmu masih ada, coba periksa lagi." });
    } finally {
      setChecking(null);
    }
  }

  function next() {
    if (last) setFinished(true);
    else go(current + 1);
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (finished || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    // Garis pembatas panel memakai panah sendiri; saat dialog terbuka, soal ada di belakangnya.
    if (event.target.closest('[role="separator"], [role="dialog"], textarea')) return;
    // Enter di tombol atau tautan menjalankan tombol itu sendiri.
    if (event.key === "Enter" && event.target.closest("button, a")) return;

    const shortcut = readShortcut(
      event.key,
      question.options.map((option) => option.letter),
    );
    if (!shortcut) return;

    // Tanpa ini, panah juga menggeser pilihan jawaban yang sedang terfokus.
    event.preventDefault();
    event.stopPropagation();

    if (shortcut.type === "primary") {
      if (entry.result) next();
      else void check();
      return;
    }
    // Lepas fokus supaya Enter berikutnya tidak menekan tombol yang terakhir diklik.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if (shortcut.type === "choose") choose(shortcut.letter);
    else go(current + shortcut.step);
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener, true);
    return () => window.removeEventListener("keydown", listener, true);
  }, []);

  // Soal baru dibaca dari atas.
  useEffect(() => {
    top.current?.closest("main")?.scrollTo({ top: 0 });
  }, [current]);

  if (finished) {
    return (
      <PracticeSummary
        title={title}
        {...summarize(entries, correctScore)}
        checked={checked}
        correctScore={correctScore}
        restarting={restarting}
        onBack={() => {
          const unchecked = entries.findIndex((item) => !item.result);
          go(unchecked === -1 ? 0 : unchecked);
          setFinished(false);
        }}
        // Server mengirim soal acak yang baru dengan kunci sesi baru.
        onRestart={() => startRestart(() => router.refresh())}
      />
    );
  }

  return (
    <QuizLayout
      openLabel={`Daftar soal (${checked}/${questions.length})`}
      topBar={
        <QuizTopBar
          exitHref="/"
          // Di HP hanya nama topik, supaya tidak terpotong.
          title={
            <>
              <span className="max-sm:hidden">Latihan · </span>
              {title}
            </>
          }
          progress={((current + 1) / questions.length) * 100}
        >
          Soal {current + 1} dari {questions.length}
        </QuizTopBar>
      }
      panel={({ close, overlay }) => (
        <NumberPanel
          states={states}
          current={current}
          onSelect={(index) => {
            go(index);
            if (overlay) close();
          }}
          finishLabel="Selesai latihan"
          onFinish={() => setFinished(true)}
          onClose={close}
          lastLetter={question.options.at(-1)?.letter}
        />
      )}
    >
      <div ref={top}>
        <QuestionView number={current + 1} total={questions.length} question={question}>
          <OptionList
            // Tiap soal punya pilihannya sendiri.
            key={question.id}
            options={question.options}
            value={entry.choice}
            onChange={choose}
            answerKey={entry.result?.answerKey}
            disabled={checking === current}
            twoColumns={question.imageUrl !== null}
          />
          {entry.result && <ExplanationBox explanation={entry.result.explanation} source={entry.result.source} />}
          {failure?.index === current && (
            <p role="alert" className="text-sm text-destructive">
              {failure.message}
            </p>
          )}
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
              onClick={() => update(current, { doubt: !entry.doubt })}
              className="max-sm:h-11 max-sm:flex-1 aria-pressed:border-warm aria-pressed:bg-warm aria-pressed:text-warm-foreground"
            >
              Ragu-ragu
            </Button>
            {entry.result ? (
              <Button className="ml-auto max-sm:h-11 max-sm:w-full" onClick={next}>
                {last ? "Lihat hasil" : "Soal berikutnya"} <ArrowRightIcon />
              </Button>
            ) : (
              <Button
                className="ml-auto max-sm:h-11 max-sm:w-full"
                disabled={!entry.choice || checking !== null}
                onClick={() => void check()}
              >
                {checking === current ? "Memeriksa..." : "Periksa jawaban"}
              </Button>
            )}
          </div>
        </QuestionView>
      </div>
    </QuizLayout>
  );
}
