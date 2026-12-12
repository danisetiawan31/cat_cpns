"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ExplanationBox } from "@/components/quiz/explanation-box";
import { NumberPanel } from "@/components/quiz/number-panel";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionView } from "@/components/quiz/question-view";
import { Key, KeyboardHint, QuizActions, QuizLayout } from "@/components/quiz/quiz-layout";
import { QuizTopBar } from "@/components/quiz/top-bar";
import { useQuizKeys } from "@/components/quiz/use-quiz-keys";
import { Button } from "@/components/ui/button";
import type { AnswerResult } from "@/lib/practice/types";
import type { CellState } from "@/lib/quiz/session";
import { reviewIndices, type Attempt, type ReviewFilter } from "@/lib/tryout/attempt";

type Props = {
  attempt: Attempt;
  results: Record<string, AnswerResult>;
  initialFilter: ReviewFilter;
  /** Soal yang dibuka pertama, bila dipilih dari peta jawaban. */
  initialIndex?: number;
  onBack: () => void;
};

const filters: { value: ReviewFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "missed", label: "Salah dan kosong" },
  { value: "wrong", label: "Salah" },
  { value: "empty", label: "Kosong" },
  { value: "doubt", label: "Ragu-ragu" },
];

export function TryoutReview({ attempt, results, initialFilter, initialIndex, onBack }: Props) {
  const [filter, setFilter] = useState(initialFilter);
  const [current, setCurrent] = useState(() => initialIndex ?? reviewIndices(attempt, initialFilter)[0] ?? 0);
  const top = useRef<HTMLDivElement>(null);

  const { questions } = attempt.paper;
  const question = questions[current];
  const result = results[question.id];
  const { choice, doubt } = attempt.answers[current];
  // Tombol dan panah hanya berpindah di antara soal yang lolos saringan.
  const list = reviewIndices(attempt, filter);
  const position = list.indexOf(current);
  const last = position === list.length - 1;

  const states = questions.map((item, index): CellState => {
    const key = results[item.id]?.answerKey;
    const picked = attempt.answers[index].choice;
    if (!key || !picked) return "idle";
    return picked === key ? "correct" : "wrong";
  });

  function move(step: number) {
    const target = list[position + step];
    if (target !== undefined) setCurrent(target);
  }

  function next() {
    if (last) onBack();
    else move(1);
  }

  function applyFilter(value: ReviewFilter) {
    const matches = reviewIndices(attempt, value);
    setFilter(value);
    if (!matches.includes(current)) setCurrent(matches[0] ?? current);
  }

  // Nomor di luar saringan tetap bisa dibuka; saringannya dilepas.
  function select(index: number) {
    if (!list.includes(index)) setFilter("all");
    setCurrent(index);
  }

  useQuizKeys([], (shortcut) => {
    if (shortcut.type === "move") move(shortcut.step);
    else next();
  });

  useEffect(() => {
    top.current?.closest("main")?.scrollTo({ top: 0 });
  }, [current]);

  return (
    <QuizLayout
      openLabel="Daftar soal"
      topBar={
        <QuizTopBar exitHref="/" title="Pembahasan">
          {position + 1} dari {list.length}
        </QuizTopBar>
      }
      panel={({ close, overlay }) => (
        <NumberPanel
          review
          states={states}
          doubts={attempt.answers.map((item) => item.doubt)}
          current={current}
          onSelect={(index) => {
            select(index);
            if (overlay) close();
          }}
          finishLabel="Kembali ke hasil"
          onFinish={onBack}
          onClose={close}
        />
      )}
    >
      <div ref={top} className="flex flex-1 flex-col">
        <div role="group" aria-label="Saring pembahasan" className="mb-5 flex flex-wrap gap-2">
          {filters.map((item) => {
            const count = reviewIndices(attempt, item.value).length;
            return (
              <Button
                key={item.value}
                variant="outline"
                size="sm"
                aria-pressed={filter === item.value}
                disabled={count === 0}
                onClick={() => applyFilter(item.value)}
                className="rounded-full px-4 tabular-nums aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground md:h-8"
              >
                {item.label} ({count})
              </Button>
            );
          })}
        </div>
        <QuestionView
          number={current + 1}
          total={questions.length}
          question={question}
          topic={{ code: question.topicCode, name: question.topicName }}
          marked={doubt}
          actions={
            <QuizActions>
              <Button
                variant="outline"
                disabled={position <= 0}
                onClick={() => move(-1)}
                className="rounded-full px-4.5 font-semibold max-sm:flex-1"
              >
                <ArrowLeftIcon aria-hidden />
                Sebelumnya
              </Button>
              <KeyboardHint>
                <Key>←</Key> <Key>→</Key> pindah soal
              </KeyboardHint>
              <Button variant="cta" className="ml-auto min-w-37 rounded-full font-bold max-sm:flex-1 @3xl:ml-0" onClick={next}>
                {last ? "Ke hasil" : "Berikutnya"}
                <ArrowRightIcon aria-hidden />
              </Button>
            </QuizActions>
          }
        >
          <OptionList
            key={question.id}
            options={question.options}
            value={choice}
            onChange={() => {}}
            answerKey={result?.answerKey}
            disabled={!result}
            twoColumns={question.imageUrl !== null}
          />
          {!result && <p className="text-sm text-muted-foreground">Soal ini sudah ditarik, jadi tidak dihitung.</p>}
          {result && !choice && <p className="text-sm text-muted-foreground">Kamu tidak menjawab soal ini.</p>}
          {result && <ExplanationBox explanation={result.explanation} source={result.source} />}
        </QuestionView>
      </div>
    </QuizLayout>
  );
}
