"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ExplanationBox } from "@/components/quiz/explanation-box";
import { NumberPanel } from "@/components/quiz/number-panel";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionView } from "@/components/quiz/question-view";
import { QuizLayout } from "@/components/quiz/quiz-layout";
import { QuizTopBar } from "@/components/quiz/top-bar";
import { useQuizKeys } from "@/components/quiz/use-quiz-keys";
import { Button } from "@/components/ui/button";
import type { AnswerResult } from "@/lib/practice/types";
import type { CellState } from "@/lib/quiz/session";
import type { Attempt } from "@/lib/tryout/attempt";

type Props = { attempt: Attempt; results: Record<string, AnswerResult>; onBack: () => void };

export function TryoutReview({ attempt, results, onBack }: Props) {
  const [current, setCurrent] = useState(0);
  const top = useRef<HTMLDivElement>(null);

  const { questions } = attempt.paper;
  const question = questions[current];
  const result = results[question.id];
  const { choice } = attempt.answers[current];
  const last = current === questions.length - 1;

  const states = questions.map((item, index): CellState => {
    const key = results[item.id]?.answerKey;
    const picked = attempt.answers[index].choice;
    if (!key || !picked) return "idle";
    return picked === key ? "correct" : "wrong";
  });

  function go(index: number) {
    setCurrent(Math.min(questions.length - 1, Math.max(0, index)));
  }

  function next() {
    if (last) onBack();
    else go(current + 1);
  }

  useQuizKeys([], (shortcut) => {
    if (shortcut.type === "move") go(current + shortcut.step);
    else next();
  });

  useEffect(() => {
    top.current?.closest("main")?.scrollTo({ top: 0 });
  }, [current]);

  return (
    <QuizLayout
      openLabel="Daftar soal"
      topBar={
        <QuizTopBar exitHref="/" title="Pembahasan" progress={((current + 1) / questions.length) * 100}>
          Soal {current + 1} dari {questions.length}
        </QuizTopBar>
      }
      panel={({ close, overlay }) => (
        <NumberPanel
          review
          states={states}
          current={current}
          onSelect={(index) => {
            go(index);
            if (overlay) close();
          }}
          finishLabel="Kembali ke hasil"
          onFinish={onBack}
          onClose={close}
        />
      )}
    >
      <div ref={top}>
        <QuestionView number={current + 1} total={questions.length} question={question}>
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
          <div className="mt-2 flex flex-wrap gap-3 border-t pt-4">
            <Button
              variant="outline"
              disabled={current === 0}
              onClick={() => go(current - 1)}
              className="max-sm:h-11 max-sm:flex-1"
            >
              <ArrowLeftIcon /> Sebelumnya
            </Button>
            <Button className="ml-auto max-sm:h-11 max-sm:flex-1" onClick={next}>
              {last ? "Kembali ke hasil" : "Soal berikutnya"} <ArrowRightIcon />
            </Button>
          </div>
        </QuestionView>
      </div>
    </QuizLayout>
  );
}
