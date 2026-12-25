import { cn } from "cn";
import { BookOpenCheckIcon, CheckIcon, ChevronRightIcon, CircleDotIcon, XIcon, type LucideIcon } from "lucide-react";

import { cardClass } from "@/components/card";
import { outcomeCellClass, scoredCellClass } from "@/components/quiz/cell-styles";
import { ExplanationText } from "@/components/quiz/explanation-box";
import { ZoomableImage } from "@/components/quiz/zoomable-image";
import type { Option, PublicQuestion } from "@/lib/practice/types";
import { outcomeOf, pointsOf, type Entry } from "@/lib/quiz/session";

type Props = {
  questions: PublicQuestion[];
  entries: Entry[];
  /** Nomor soal (mulai dari 0) sesuai urutan tampil. */
  order: number[];
  /** Dinilai per opsi (TKP). */
  scored: boolean;
  onOpen: (index: number) => void;
};

/** Soal yang salah langsung terbaca beserta pembahasannya, tanpa dibuka satu per satu. */
export function ReviewCard({ questions, entries, order, scored, onOpen }: Props) {
  return (
    <section className={cn(cardClass, "p-4 sm:px-6 sm:py-5.5")}>
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
          <BookOpenCheckIcon className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-[15px] font-bold">Yang perlu diulang</h2>
          <p className="text-xs text-muted-foreground">
            {order.length > 0
              ? `${order.length} soal. Klik soal untuk membuka atau menutup pembahasannya.`
              : `${scored ? "Semua jawaban terbaik" : "Semua soal benar"}. Klik nomor di peta jawaban untuk membaca pembahasannya.`}
          </p>
        </div>
      </div>

      <div className={cn("divide-y", order.length > 0 && "mt-3.5 border-t")}>
        {order.map((index, position) => {
          const question = questions[index];
          const entry = entries[index];
          const outcome = outcomeOf(entry);
          // Poin pilihan peserta; hanya berarti untuk TKP (tidak memakai nilai jawaban benar).
          const points = pointsOf(entry, 0);

          return (
            <details key={question.id} open={position === 0} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-md py-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-[9px] border-[1.5px] text-xs font-extrabold tabular-nums",
                    (scored ? scoredCellClass : outcomeCellClass)[outcome],
                  )}
                >
                  {index + 1}
                </span>
                <span className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold break-words whitespace-pre-line group-open:line-clamp-none">
                  {question.body}
                </span>
                <span
                  className={cn(
                    "shrink-0 text-xs font-semibold",
                    outcome === "wrong" ? (scored ? "text-amber-800" : "text-destructive") : "text-slate-600",
                  )}
                >
                  {outcome === "wrong" ? (scored ? `${points} poin` : "Salah") : "Belum diperiksa"}
                </span>
                <ChevronRightIcon className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-90" aria-hidden />
              </summary>

              <div className="flex flex-col gap-2.5 pb-4 sm:pl-11">
                {question.imageUrl && <ZoomableImage src={question.imageUrl} alt={`Gambar soal ${index + 1}`} />}
                {entry.result ? (
                  <>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Answer
                        label={scored ? `Jawabanmu, ${points} poin` : "Jawabanmu"}
                        option={question.options.find((option) => option.letter === entry.choice)}
                        icon={scored ? CircleDotIcon : XIcon}
                        tone={scored ? "bg-orange-50 text-amber-800" : "bg-red-50 text-destructive"}
                      />
                      <Answer
                        label={scored ? `Jawaban terbaik, ${Math.max(...(entry.result.scores ?? []))} poin` : "Jawaban benar"}
                        option={question.options.find((option) => option.letter === entry.result?.answerKey)}
                        icon={CheckIcon}
                        tone="bg-success-soft text-success"
                      />
                    </div>
                    {entry.result.explanation && (
                      <div className="flex flex-col gap-1.5">
                        <p className="text-[13px] font-bold">Pembahasan</p>
                        <ExplanationText text={entry.result.explanation} compact />
                      </div>
                    )}
                    {entry.result.source && <p className="text-xs text-muted-foreground">Sumber: {entry.result.source}</p>}
                  </>
                ) : (
                  <>
                    <p className="text-[13px] text-slate-700">Jawaban dan pembahasan muncul setelah soal ini kamu periksa.</p>
                    <button
                      type="button"
                      onClick={() => onOpen(index)}
                      className="flex min-h-9 cursor-pointer items-center self-start rounded-md text-[13px] font-bold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      Kerjakan soal ini
                    </button>
                  </>
                )}
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}

function Answer({ label, option, icon: Icon, tone }: { label: string; option?: Option; icon: LucideIcon; tone: string }) {
  return (
    <div className={cn("flex items-start gap-2.5 rounded-xl px-3 py-2.5", tone)}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 text-[13px]">
        <p className="text-xs font-bold">{label}</p>
        {option && (
          <p className="break-words text-foreground">
            {option.letter}. {option.text}
          </p>
        )}
        {option?.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- gambar dari Storage, ukurannya tidak diketahui
          <img src={option.imageUrl} alt={`Gambar opsi ${option.letter}`} className="mt-2 max-h-40 rounded-md" />
        )}
      </div>
    </div>
  );
}
