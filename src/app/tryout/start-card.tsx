import { cn } from "cn";
import {
  ArrowLeftRightIcon,
  ArrowRightIcon,
  BookOpenCheckIcon,
  ChartColumnIcon,
  CheckIcon,
  LayersIcon,
  SaveIcon,
  TimerIcon,
} from "lucide-react";

import { cardClass } from "@/components/card";
import { Button } from "@/components/ui/button";
import { ExamClock, IconList, NightPanel, nightButtonClass, ScorePills, StatTiles } from "./card-parts";
import type { TryoutInfo } from "./tryout-intro";

const rules = [
  { icon: SaveIcon, tone: "bg-blue-50 text-blue-700", text: "Jawaban tersimpan otomatis" },
  { icon: ArrowLeftRightIcon, tone: "bg-violet-50 text-violet-700", text: "Boleh melompati dan mengganti jawaban" },
  { icon: TimerIcon, tone: "bg-orange-50 text-amber-700", text: "Selesai sendiri saat waktu habis" },
  { icon: BookOpenCheckIcon, tone: "bg-green-50 text-green-700", text: "Pembahasan muncul setelah selesai" },
];

type Props = { info: TryoutInfo; starting: boolean; failure: string | null; onStart: () => void };

/** Semua yang perlu diketahui sebelum mulai, dengan jam ujian dan tombol mulai di sampingnya. */
export function StartCard({ info, starting, failure, onStart }: Props) {
  const stats = [
    { icon: CheckIcon, solid: "bg-blue-600", soft: "bg-blue-50", value: info.questionCount, label: "soal" },
    { icon: LayersIcon, solid: "bg-violet-600", soft: "bg-violet-50", value: info.topics.length, label: "topik, dibagi rata" },
    {
      icon: ChartColumnIcon,
      solid: "bg-amber-700",
      soft: "bg-orange-50",
      value: info.questionCount * info.correctScore,
      label: "nilai maksimal",
    },
  ];

  return (
    <section aria-label="Siap mulai" className={cn(cardClass, "grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_22.375rem]")}>
      <div className="flex flex-col justify-center gap-4.5 p-4 sm:p-6">
        <StatTiles stats={stats} />

        <div>
          <ScorePills correctScore={info.correctScore}>
            <span className="text-[13px] text-slate-600">Jangan tinggalkan yang kosong.</span>
          </ScorePills>
          {info.questionCount < info.fullCount && (
            <p className="mt-2 text-[13px] text-muted-foreground">
              Bank soal belum penuh. Tryout lengkap berisi {info.fullCount} soal.
            </p>
          )}
        </div>

        <IconList items={rules} />
      </div>

      <NightPanel>
        <p className="relative text-[13px] font-semibold text-indigo-200">Waktu pengerjaan</p>
        <ExamClock durationSeconds={info.durationSeconds} questionCount={info.questionCount} />
        <Button
          className={nightButtonClass}
          disabled={starting}
          onClick={onStart}
        >
          {starting ? "Menyiapkan soal..." : "Mulai tryout"}
          {!starting && <ArrowRightIcon aria-hidden />}
        </Button>
        <p className="relative text-xs text-indigo-200">Waktu tetap jalan walau halaman ditutup</p>
        {failure && (
          <p role="alert" className="relative text-sm font-semibold text-red-200">
            {failure}
          </p>
        )}
      </NightPanel>
    </section>
  );
}
