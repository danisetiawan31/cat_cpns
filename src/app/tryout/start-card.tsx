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
import { IconList, NightPanel, nightButtonClass, StatTiles } from "./card-parts";
import type { TryoutInfo } from "./tryout-intro";

const rules = [
  { icon: SaveIcon, tone: "bg-blue-50 text-blue-700", text: "Jawaban tersimpan otomatis" },
  { icon: ArrowLeftRightIcon, tone: "bg-violet-50 text-violet-700", text: "Boleh melompati dan mengganti jawaban" },
  { icon: TimerIcon, tone: "bg-orange-50 text-amber-700", text: "Selesai sendiri saat waktu habis" },
  { icon: BookOpenCheckIcon, tone: "bg-green-50 text-green-700", text: "Pembahasan muncul setelah selesai" },
];

const pill = "inline-flex h-8 items-center gap-2 rounded-full pr-1.5 pl-3 text-[13px] font-semibold";
const pillValue = "inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-white px-1.5 font-extrabold";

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
          <p className="flex flex-wrap items-center gap-2">
            <span className={cn(pill, "bg-success-soft text-success")}>
              Benar <span className={pillValue}>+{info.correctScore}</span>
            </span>
            <span className={cn(pill, "bg-red-50 text-destructive")}>
              Salah <span className={pillValue}>0</span>
            </span>
            <span className={cn(pill, "bg-secondary text-slate-600")}>
              Kosong <span className={pillValue}>0</span>
            </span>
            <span className="text-[13px] text-slate-600">Jangan tinggalkan yang kosong.</span>
          </p>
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

// 60 garis menit; dihitung sekali karena tidak pernah berubah.
const ticks = Array.from({ length: 60 }, (_, index) => {
  const angle = (2 * Math.PI * index) / 60;
  const major = index % 5 === 0;
  const point = (radius: number) => ({
    x: (100 + radius * Math.sin(angle)).toFixed(1),
    y: (100 - radius * Math.cos(angle)).toFixed(1),
  });
  return { from: point(76), to: point(major ? 70 : 73), opacity: major ? 0.55 : 0.25 };
});

/** Jam ujian: cincin penuh berarti seluruh waktu masih utuh. */
function ExamClock({ durationSeconds, questionCount }: { durationSeconds: number; questionCount: number }) {
  return (
    <div className="relative size-43">
      <svg className="size-full" viewBox="0 0 200 200" fill="none" aria-hidden>
        <circle cx="100" cy="100" r="86" className="stroke-white/12" strokeWidth="10" />
        <circle cx="100" cy="100" r="86" className="stroke-warm" strokeWidth="10" />
        {ticks.map(({ from, to, opacity }, index) => (
          <line
            key={index}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="white"
            strokeOpacity={opacity}
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center">
        {/* Durasi tryout selalu menit bulat (lihat tryoutDuration). */}
        <span className="text-[40px] leading-tight font-extrabold tabular-nums">{durationSeconds / 60}:00</span>
        <span className="text-xs text-indigo-200">{Math.round(durationSeconds / questionCount)} detik per soal</span>
      </p>
    </div>
  );
}
