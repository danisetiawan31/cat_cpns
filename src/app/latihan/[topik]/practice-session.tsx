"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { DoubtButton } from "@/components/quiz/doubt-button";
import { ExplanationBox } from "@/components/quiz/explanation-box";
import { NumberPanel } from "@/components/quiz/number-panel";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionView } from "@/components/quiz/question-view";
import { Key, KeyboardHint, QuizActions, QuizLayout } from "@/components/quiz/quiz-layout";
import { QuizTopBar } from "@/components/quiz/top-bar";
import { useQuizKeys } from "@/components/quiz/use-quiz-keys";
import { Button } from "@/components/ui/button";
import type { TestTypeCode } from "@/lib/config";
import type { PublicQuestion } from "@/lib/practice/types";
import { cellState, type Entry } from "@/lib/quiz/session";
import { checkAnswer } from "./actions";
import { PracticeSummary } from "./practice-summary";

type Props = {
  code: string;
  testType: TestTypeCode;
  title: string;
  questions: PublicQuestion[];
  correctScore: number;
  /** Dinilai per opsi (TKP). */
  scored: boolean;
};

// Jawaban hanya hidup di komponen ini; tidak ada yang disimpan di database.
export function PracticeSession({ code, testType, title, questions, correctScore, scored }: Props) {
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

  useQuizKeys(
    question.options.map((option) => option.letter),
    (shortcut) => {
      if (shortcut.type === "choose") choose(shortcut.letter);
      else if (shortcut.type === "move") go(current + shortcut.step);
      else if (entry.result) next();
      else void check();
    },
    !finished,
  );

  // Soal baru dibaca dari atas.
  useEffect(() => {
    top.current?.closest("main")?.scrollTo({ top: 0 });
  }, [current]);

  if (finished) {
    return (
      <PracticeSummary
        code={code}
        testType={testType}
        title={title}
        questions={questions}
        entries={entries}
        correctScore={correctScore}
        scored={scored}
        restarting={restarting}
        onOpen={(index) => {
          go(index);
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
          exitHref="/latihan"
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
          doubts={entries.map((item) => item.doubt)}
          current={current}
          onSelect={(index) => {
            go(index);
            if (overlay) close();
          }}
          finishLabel="Selesai latihan"
          onFinish={() => setFinished(true)}
          onClose={close}
        />
      )}
    >
      <div ref={top} className="flex flex-1 flex-col">
        <QuestionView
          number={current + 1}
          total={questions.length}
          question={question}
          topic={{ code, name: title }}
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
              <DoubtButton checked={entry.doubt} onToggle={() => update(current, { doubt: !entry.doubt })} />
              <KeyboardHint>
                <Key>A</Key>–<Key>{question.options.at(-1)?.letter}</Key> memilih, <Key>Enter</Key>{" "}
                {entry.result ? "lanjut" : "periksa"}
              </KeyboardHint>
              {entry.result ? (
                <Button
                  variant="cta"
                  className="ml-auto min-w-37 rounded-full font-bold max-sm:order-last max-sm:w-full @3xl:ml-0"
                  onClick={next}
                >
                  {last ? "Lihat hasil" : "Lanjut"}
                  <ArrowRightIcon aria-hidden />
                </Button>
              ) : (
                // Di HP keduanya satu baris sendiri.
                <div className="ml-auto flex gap-2 max-sm:order-last max-sm:w-full @3xl:ml-0">
                  {/* Boleh pindah tanpa menjawab; soalnya tetap tercatat belum diperiksa. */}
                  <Button variant="ghost" className="rounded-full md:h-10" disabled={checking !== null} onClick={next}>
                    Lewati
                  </Button>
                  <Button
                    variant="cta"
                    className="min-w-37 rounded-full font-bold max-sm:flex-1 md:h-10"
                    disabled={!entry.choice || checking !== null}
                    onClick={() => void check()}
                  >
                    {checking === current ? "Memeriksa..." : "Periksa jawaban"}
                  </Button>
                </div>
              )}
            </QuizActions>
          }
        >
          <OptionList
            // Tiap soal punya pilihannya sendiri.
            key={question.id}
            options={question.options}
            value={entry.choice}
            onChange={choose}
            answerKey={entry.result?.answerKey}
            scores={entry.result?.scores}
            disabled={checking === current}
            twoColumns={question.imageUrl !== null}
          />
          {entry.result && <ExplanationBox explanation={entry.result.explanation} source={entry.result.source} />}
          {failure?.index === current && (
            <p role="alert" className="text-sm text-destructive">
              {failure.message}
            </p>
          )}
        </QuestionView>
      </div>
    </QuizLayout>
  );
}
