"use client";

import { cn } from "cn";
import { ArrowRightIcon, ChartColumnIcon, CheckIcon, CircleDotIcon, FlagIcon, MinusIcon, RotateCcwIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { BrandPage } from "@/app/tryout/brand-page";
import { IconList, NightPanel, nightButtonClass, StatTiles, type IconItem } from "@/app/tryout/card-parts";
import { ScoreDial } from "@/app/tryout/result-cards";
import { StudyCard } from "@/app/tryout/side-cards";
import { cardClass } from "@/components/card";
import { outcomeCellClass, scoredCellClass } from "@/components/quiz/cell-styles";
import { Button, buttonVariants } from "@/components/ui/button";
import type { TestTypeCode } from "@/lib/config";
import type { PublicQuestion } from "@/lib/practice/types";
import { doubtCounts, outcomeOf, pointsHeadline, practiceHeadline, reviewOrder, summarize, type Entry } from "@/lib/quiz/session";
import { PageTitle } from "./page-title";
import { ReviewCard } from "./review-card";
import { useLastTryout } from "./use-last-tryout";

type Props = {
  code: string;
  testType: TestTypeCode;
  title: string;
  questions: PublicQuestion[];
  entries: Entry[];
  correctScore: number;
  /** Dinilai per opsi (TKP). */
  scored: boolean;
  restarting: boolean;
  /** Membuka soal nomor ini (mulai dari 0) di layar soal. */
  onOpen: (index: number) => void;
  onRestart: () => void;
};

const keyWords = { correct: "benar", wrong: "salah", empty: "belum diperiksa", legend: ["Benar", "Salah", "Belum"] };
const scoredWords = { correct: "jawaban terbaik", wrong: "kurang tepat", empty: "belum diperiksa", legend: ["Terbaik", "Kurang tepat", "Belum"] };
const OUTCOMES = ["correct", "wrong", "empty"] as const;

export function PracticeSummary(props: Props) {
  const { code, testType, title, questions, entries, correctScore, scored, restarting, onOpen, onRestart } = props;
  const words = scored ? scoredWords : keyWords;
  const cellClass = scored ? scoredCellClass : outcomeCellClass;
  const heading = useRef<HTMLHeadingElement>(null);
  const { own, weakest } = useLastTryout(testType, code);
  const { correct, total, score } = summarize(entries, correctScore);
  const outcomes = entries.map(outcomeOf);
  const wrong = outcomes.filter((outcome) => outcome === "wrong").length;
  const unchecked = total - correct - wrong;
  const doubts = doubtCounts(entries);

  // Pembaca layar dan keyboard langsung berada di hasil, dibaca dari atas.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, []);

  const facts: IconItem[] = [];
  if (doubts.total > 0) {
    facts.push({ icon: FlagIcon, tone: "bg-violet-50 text-violet-700", text: `${doubts.total} soal ragu-ragu, ${doubts.correct} ternyata ${scored ? "jawaban terbaik" : "benar"}` });
  }
  if (own) {
    facts.push({ icon: ChartColumnIcon, tone: "bg-green-50 text-green-700", text: `Di tryout terakhir: ${own.correct} dari ${own.total} benar` });
  }

  return (
    <BrandPage current="/latihan">
      <PageTitle code={code} heading="Hasil latihan" note={title} headingRef={heading} />

      <section aria-label="Ringkasan nilai" className={cn(cardClass, "grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_22.375rem]")}>
        <div className="flex min-w-0 flex-col justify-center gap-4 p-4 sm:p-6">
          <h2 className="text-xl font-extrabold tracking-tight">
            {scored
              ? pointsHeadline(score, total * correctScore, total - unchecked, total)
              : practiceHeadline(correct, total - unchecked, total)}
          </h2>
          <StatTiles
            stats={[
              { icon: CheckIcon, solid: "bg-success", soft: "bg-success-soft", value: correct, label: scored ? "terbaik" : "benar" },
              scored
                ? { icon: CircleDotIcon, solid: "bg-amber-700", soft: "bg-orange-50", value: wrong, label: "kurang tepat" }
                : { icon: XIcon, solid: "bg-destructive", soft: "bg-red-50", value: wrong, label: "salah" },
              { icon: MinusIcon, solid: "bg-slate-500", soft: "bg-secondary", value: unchecked, label: "belum" },
            ]}
          />

          <div className="border-t pt-4">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h3 className="text-sm font-bold">Peta jawaban</h3>
              <ul className="flex gap-3.5 text-xs text-slate-600" aria-hidden>
                {OUTCOMES.map((outcome, index) => (
                  <li key={outcome} className="flex items-center gap-1.5">
                    <span className={cn("size-2.5 rounded-[3px] border-[1.5px]", cellClass[outcome])} />
                    {words.legend[index]}
                  </li>
                ))}
              </ul>
            </div>
            <ol className="mt-2.5 flex flex-wrap gap-2">
              {outcomes.map((outcome, index) => (
                <li key={questions[index].id}>
                  <button
                    type="button"
                    onClick={() => onOpen(index)}
                    aria-label={`Soal ${index + 1}, ${words[outcome]}`}
                    className={cn(
                      "flex size-10 cursor-pointer items-center justify-center rounded-[10px] border-[1.5px] text-[13px] font-bold tabular-nums outline-none hover:brightness-95 focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:size-11",
                      cellClass[outcome],
                    )}
                  >
                    {index + 1}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {facts.length > 0 && <IconList items={facts} className="border-t-0 pt-0" />}
        </div>

        <NightPanel>
          <p className="relative text-[13px] font-semibold text-indigo-200">Nilaimu</p>
          <ScoreDial score={score} maxScore={total * correctScore} />
          <Button className={nightButtonClass} onClick={() => onOpen(Math.max(0, entries.findIndex((entry) => !entry.result)))}>
            {unchecked > 0 ? `Lanjutkan ${unchecked} soal tersisa` : "Lihat jawaban dan pembahasan"}
            <ArrowRightIcon aria-hidden />
          </Button>
          <Button
            variant="outline"
            className="relative w-full rounded-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white focus-visible:ring-white/60 md:h-10"
            disabled={restarting}
            onClick={onRestart}
          >
            <RotateCcwIcon aria-hidden />
            {restarting ? "Menyiapkan soal..." : "Ulangi latihan"}
          </Button>
          <p className="relative text-xs text-indigo-200">Hasilnya tidak disimpan.</p>
        </NightPanel>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22.375rem]">
        <ReviewCard questions={questions} entries={entries} order={reviewOrder(entries)} scored={scored} onOpen={onOpen} />
        <div className="flex flex-col gap-3">
          {weakest && <StudyCard topic={weakest} />}
          <Link href="/latihan" className={buttonVariants({ variant: "outline", className: "rounded-full font-semibold" })}>
            Pilih topik lain
          </Link>
        </div>
      </div>
    </BrandPage>
  );
}
