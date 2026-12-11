import { cn } from "cn";
import { ChartColumnIcon, ClockIcon, LayersIcon, TargetIcon } from "lucide-react";

type Props = { topicCount: number; questionCount: number; durationMinutes: number; maxScore: number };

export function StatsBar({ topicCount, questionCount, durationMinutes, maxScore }: Props) {
  const stats = [
    { value: topicCount, label: "topik SPBE", icon: LayersIcon, tone: "from-blue-500 to-blue-600" },
    { value: questionCount, label: "soal per tryout", icon: TargetIcon, tone: "from-violet-500 to-violet-700" },
    { value: durationMinutes, label: "menit waktu ujian", icon: ClockIcon, tone: "from-cyan-500 to-cyan-700" },
    { value: maxScore, label: "nilai maksimal", icon: ChartColumnIcon, tone: "from-amber-500 to-amber-600" },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 md:px-6">
      <dl className="grid grid-cols-2 gap-5 rounded-2xl bg-card p-5 shadow-[0_20px_50px_-25px_rgb(15_23_42/0.3)] md:grid-cols-4">
        {stats.map(({ value, label, icon: Icon, tone }) => (
          <div key={label} className="flex items-center gap-3 md:justify-center">
            <span
              className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white", tone)}
              aria-hidden
            >
              <Icon className="size-5" />
            </span>
            <div className="flex flex-col-reverse">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-xl leading-tight font-bold tabular-nums">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
