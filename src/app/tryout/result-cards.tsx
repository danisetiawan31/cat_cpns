import { cn } from "cn";
import {
  ArrowRightIcon,
  ChartColumnIcon,
  CheckIcon,
  FlagIcon,
  LayoutGridIcon,
  MinusIcon,
  RotateCcwIcon,
  TargetIcon,
  TimerIcon,
  TrendingUpIcon,
  XIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { byPointsLost, doubtSummary, grade, timeUsedLabel, type Attempt } from "@/lib/tryout/attempt";
import { addScore, scoreChange, scoreStanding, type ScoreRecord } from "@/lib/tryout/history";
import { cardClass } from "./brand-page";
import { IconList, NightPanel, nightButtonClass, StatTiles, type IconItem } from "./card-parts";

type Result = ReturnType<typeof grade>;

function headline(change: number | null) {
  if (change === null) return "Tryoutmu sudah dinilai";
  if (change === 0) return "Nilainya sama dengan tryout sebelumnya";
  return `${change > 0 ? "Naik" : "Turun"} ${Math.abs(change)} poin dari tryout sebelumnya`;
}

function timeText(attempt: Attempt) {
  const total = attempt.paper.durationSeconds / 60;
  if (attempt.finishedAt === attempt.endsAt) return `Waktu habis setelah ${total} menit`;
  const used = timeUsedLabel(attempt);
  return used.startsWith("kurang") ? `Selesai dalam ${used}` : `Selesai dalam ${used.replace(" menit", "")} dari ${total} menit`;
}

type SummaryProps = {
  attempt: Attempt;
  result: Result;
  history: ScoreRecord[];
  onReview: () => void;
  onRestart: () => void;
};

/** Nilai, rinciannya, dan dua tindakan berikutnya; bentuknya mengikuti kartu "siap mulai". */
export function ResultSummary({ attempt, result, history, onReview, onRestart }: SummaryProps) {
  const { correct, wrong, empty, score, maxScore } = result;
  const current = { endsAt: attempt.endsAt, finishedAt: attempt.finishedAt ?? attempt.endsAt, score, maxScore };
  // Tryout ini mungkin belum tercatat saat layar pertama tampil.
  const records = addScore(history, current);
  const standing = scoreStanding(records, current);
  const withdrawn = attempt.paper.questions.length - (correct + wrong + empty);
  const missed = wrong + empty;
  const doubts = doubtSummary(attempt);
  const mostLost = byPointsLost(result.topics)[0];

  const facts: IconItem[] = [{ icon: TimerIcon, tone: "bg-orange-50 text-amber-700", text: timeText(attempt) }];
  if (standing) {
    facts.push({
      icon: ChartColumnIcon,
      tone: "bg-green-50 text-green-700",
      text: `Rata-rata ${standing.count} tryout terakhir: ${standing.average} dari ${maxScore}`,
    });
  }
  if (doubts.total > 0) {
    facts.push({ icon: FlagIcon, tone: "bg-violet-50 text-violet-700", text: `${doubts.total} soal ragu-ragu, ${doubts.correct} ternyata benar` });
  }
  if (missed > 0 && mostLost) {
    facts.push({ icon: TargetIcon, tone: "bg-blue-50 text-blue-700", text: `${maxScore - score} poin hilang, terbanyak di ${mostLost.name}` });
  }

  return (
    <section aria-label="Ringkasan nilai" className={cn(cardClass, "grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_22.375rem]")}>
      <div className="flex flex-col justify-center gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-xl font-extrabold tracking-tight">{headline(scoreChange(records, current))}</h2>
          {standing?.isBest && (
            <span className="inline-flex h-6.5 items-center gap-1.5 rounded-full bg-success-soft px-2.5 text-xs font-bold text-success">
              <TrendingUpIcon className="size-3.5" aria-hidden />
              Terbaik dari {standing.count} tryout terakhir
            </span>
          )}
        </div>

        <StatTiles
          stats={[
            { icon: CheckIcon, solid: "bg-success", soft: "bg-success-soft", value: correct, label: "benar" },
            { icon: XIcon, solid: "bg-destructive", soft: "bg-red-50", value: wrong, label: "salah" },
            { icon: MinusIcon, solid: "bg-slate-500", soft: "bg-secondary", value: empty, label: "kosong" },
          ]}
        />

        {/* Angkanya sudah ditulis di atas, jadi batang ini tidak dibacakan. */}
        <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-slate-200" aria-hidden>
          <span className="bg-success" style={{ flexGrow: correct }} />
          <span className="bg-destructive" style={{ flexGrow: wrong }} />
          <span className="bg-slate-300" style={{ flexGrow: empty }} />
        </div>

        {withdrawn > 0 && <p className="text-sm text-muted-foreground">{withdrawn} soal sudah ditarik, jadi tidak dihitung.</p>}

        <IconList items={facts} />
      </div>

      <NightPanel>
        <p className="relative text-[13px] font-semibold text-indigo-200">Nilaimu</p>
        <ScoreDial score={score} maxScore={maxScore} />
        <Button className={nightButtonClass} onClick={onReview}>
          {missed > 0 ? `Bahas ${missed} soal` : "Lihat pembahasan"}
          <ArrowRightIcon aria-hidden />
        </Button>
        <Button
          variant="outline"
          className="relative w-full rounded-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white focus-visible:ring-white/60 md:h-10"
          onClick={onRestart}
        >
          <RotateCcwIcon aria-hidden />
          Tryout lagi
        </Button>
      </NightPanel>
    </section>
  );
}

const CIRCUMFERENCE = 2 * Math.PI * 86;

/** Panjang busur kuning sama dengan bagian nilai dari nilai maksimalnya. */
function ScoreDial({ score, maxScore }: { score: number; maxScore: number }) {
  return (
    <div className="relative size-39">
      <svg className="size-full -rotate-90" viewBox="0 0 200 200" fill="none" aria-hidden>
        <circle cx="100" cy="100" r="86" className="stroke-white/15" strokeWidth="12" />
        {score > 0 && (
          <circle
            cx="100"
            cy="100"
            r="86"
            className="stroke-warm"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${(CIRCUMFERENCE * score) / maxScore} ${CIRCUMFERENCE}`}
          />
        )}
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl leading-none font-extrabold tracking-tight tabular-nums">{score}</span>
        <span className="mt-1 text-xs text-indigo-200">dari {maxScore}</span>
      </p>
    </div>
  );
}

type Outcome = "correct" | "wrong" | "empty" | "withdrawn";

// Yang salah diberi garis tepi, supaya beda dari yang benar bukan cuma warnanya.
const outcomes: Record<Outcome, { label: string; className: string }> = {
  correct: { label: "benar", className: "border-transparent bg-green-100 text-green-800" },
  wrong: { label: "salah", className: "border-destructive bg-red-100 text-red-800" },
  empty: { label: "kosong", className: "border-transparent bg-slate-200 text-slate-600" },
  withdrawn: { label: "ditarik", className: "border-dashed border-input text-muted-foreground" },
};

export function AnswerMapCard({ attempt, onSelect }: { attempt: Attempt; onSelect: (index: number) => void }) {
  const items = attempt.paper.questions.map((question, index) => {
    const key = attempt.results?.[question.id]?.answerKey;
    const { choice } = attempt.answers[index];
    const outcome: Outcome = !key ? "withdrawn" : !choice ? "empty" : choice === key ? "correct" : "wrong";
    return { id: question.id, outcome };
  });
  const legend = (Object.keys(outcomes) as Outcome[]).filter(
    (outcome) => outcome !== "withdrawn" || items.some((item) => item.outcome === "withdrawn"),
  );

  return (
    <section className={cn(cardClass, "p-4 sm:px-6 sm:py-5.5")}>
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white">
          <LayoutGridIcon className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-[15px] font-bold">Peta jawaban</h2>
          <p className="text-xs text-muted-foreground">Klik nomor untuk membaca pembahasannya</p>
        </div>
      </div>
      <ul className="mt-3.5 flex flex-wrap gap-x-3.5 gap-y-1 text-xs text-slate-600" aria-hidden>
        {legend.map((outcome) => (
          <li key={outcome} className="flex items-center gap-1.5 capitalize">
            <span className={cn("size-2.5 rounded-[3px] border-[1.5px]", outcomes[outcome].className)} />
            {outcomes[outcome].label}
          </li>
        ))}
      </ul>
      <ol className="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(26px,1fr))] gap-[5px] max-md:grid-cols-[repeat(auto-fill,minmax(44px,1fr))]">
        {items.map(({ id, outcome }, index) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Soal ${index + 1}, ${outcomes[outcome].label}`}
              className={cn(
                "flex aspect-square w-full cursor-pointer items-center justify-center rounded-[7px] border-[1.5px] text-[11px] font-bold tabular-nums outline-none hover:brightness-95 focus-visible:ring-3 focus-visible:ring-ring/50 max-md:text-xs",
                outcomes[outcome].className,
              )}
            >
              {index + 1}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
