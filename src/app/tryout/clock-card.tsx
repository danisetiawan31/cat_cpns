import { cn } from "cn";

import { formatClock, paceDuration, timeNotice, warningSeconds } from "@/lib/tryout/attempt";

const CIRCUMFERENCE = 2 * Math.PI * 86;

type Props = { left: number; duration: number; unanswered: number };

/** Jam ujian: cincin sisa waktu dan waktu yang tersisa per soal. */
export function ClockCard({ left, duration, unanswered }: Props) {
  const urgent = left <= warningSeconds(duration);
  const pace = paceDuration(left, unanswered);
  const share = Math.min(1, Math.max(0, left / duration));
  const soft = urgent ? "text-amber-100" : "text-indigo-200";

  return (
    <section
      className={cn(
        "relative flex shrink-0 items-center gap-3.5 overflow-hidden rounded-3xl bg-linear-150 px-4.5 py-4 text-white shadow-[0_24px_48px_-30px_rgb(17_26_58/0.7)]",
        urgent ? "from-[#7c2d12] to-[#b45309]" : "from-[#111a3a] to-[#312e81]",
      )}
    >
      <span
        className={cn("absolute -top-30 -right-25 size-56 rounded-full blur-3xl", urgent ? "bg-amber-400/35" : "bg-blue-400/35")}
        aria-hidden
      />
      <span
        className={cn("absolute -bottom-28 -left-22 size-44 rounded-full blur-3xl", urgent ? "bg-red-400/35" : "bg-violet-400/35")}
        aria-hidden
      />
      <div className="relative size-26 shrink-0">
        <svg className="size-full -rotate-90" viewBox="0 0 200 200" fill="none" aria-hidden>
          <circle cx="100" cy="100" r="86" className="stroke-white/15" strokeWidth="14" />
          {share > 0 && (
            <circle
              cx="100"
              cy="100"
              r="86"
              className="stroke-warm"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${CIRCUMFERENCE * share} ${CIRCUMFERENCE}`}
            />
          )}
        </svg>
        <p
          role="timer"
          aria-label="Sisa waktu"
          className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold tracking-tight tabular-nums"
        >
          {formatClock(left)}
        </p>
      </div>
      <div className="relative min-w-0">
        <p className={cn("text-[13px] font-bold", soft)}>{timeNotice(left, duration) ?? "Sisa waktu"}</p>
        <p className="mt-1 text-[17px] leading-snug font-extrabold">{pace ? `${pace} per soal` : "Semua soal dijawab"}</p>
        {unanswered > 0 && <p className={cn("text-xs", soft)}>{unanswered} soal belum dijawab</p>}
      </div>
    </section>
  );
}
