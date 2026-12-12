import { cn } from "cn";
import { ChartColumnIcon, CheckIcon, ClockIcon } from "lucide-react";

type Props = { topicCount: number; questionCount: number; durationMinutes: number; correctScore: number };

/** Ringkasan aturan tryout, dengan gambaran daftar nomor soalnya. */
export function TryoutPreview({ topicCount, questionCount, durationMinutes, correctScore }: Props) {
  const stats = [
    { value: questionCount, label: "soal", icon: CheckIcon, tile: "bg-primary", soft: "bg-primary-soft" },
    { value: durationMinutes, label: "menit", icon: ClockIcon, tile: "bg-violet-600", soft: "bg-violet-50" },
    { value: questionCount * correctScore, label: "nilai maksimal", icon: ChartColumnIcon, tile: "bg-amber-700", soft: "bg-orange-50" },
  ];

  return (
    <section
      id="tryout"
      className="mx-auto grid w-full max-w-6xl items-center gap-7 px-5 pt-11 md:px-6 md:pt-16 lg:grid-cols-[27rem_minmax(0,1fr)] lg:gap-12"
    >
      <div className="flex flex-col gap-4">
        <h2 className="text-[1.375rem] leading-tight font-extrabold tracking-tight md:text-[1.625rem]">
          Sekali tryout, seperti ujian sungguhan
        </h2>
        <dl className="grid grid-cols-3 gap-2.5 md:gap-3">
          {stats.map(({ value, label, icon: Icon, tile, soft }) => (
            <div key={label} className={cn("flex flex-col gap-1.5 rounded-2xl px-2.5 py-3.5 md:p-4", soft)}>
              <span className={cn("flex size-9 items-center justify-center rounded-xl text-white", tile)} aria-hidden>
                <Icon className="size-4.5" />
              </span>
              <div className="flex flex-col-reverse">
                <dt className="text-xs text-slate-600 md:text-[13px]">{label}</dt>
                <dd className="text-2xl leading-tight font-extrabold tabular-nums md:text-[1.75rem]">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
        <p className="text-[15px] text-slate-700">
          Soal dibagi rata dari {topicCount} topik. Benar bernilai {correctScore} dan salah tidak mengurangi nilai, jadi
          jangan biarkan ada yang kosong.
        </p>
      </div>
      <NumberMap count={questionCount} />
    </section>
  );
}

const doubts = [9, 23, 31];
const current = 43;

const legend = [
  { label: "Dijawab", swatch: "border-primary bg-primary" },
  { label: "Ragu-ragu", swatch: "border-amber-600 bg-warm" },
  { label: "Belum", swatch: "border-slate-400 bg-white" },
];

// Hiasan: keadaan nomor dan sisa waktunya hanya contoh.
function NumberMap({ count }: { count: number }) {
  return (
    <div className="flex flex-col gap-4 rounded-[1.25rem] border bg-card px-3 py-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold sm:text-base">Daftar soal saat tryout</p>
          <p className="text-[13px] text-slate-600">Contoh tampilan</p>
        </div>
        <p className="flex items-center gap-2 rounded-[0.625rem] bg-[#111a3a] px-3 py-1.5 text-sm font-bold text-white" aria-hidden>
          <ClockIcon className="size-5 text-warm" /> 58:20
        </p>
      </div>
      <ol className="mx-auto grid w-full max-w-xl grid-cols-10 gap-[5px] lg:grid-cols-20" aria-hidden>
        {Array.from({ length: count }, (_, index) => {
          const number = index + 1;
          const doubt = doubts.includes(number);
          return (
            <li
              key={number}
              className={cn(
                "flex aspect-square items-center justify-center rounded-md border text-[10px] font-bold tabular-nums",
                doubt
                  ? "border-warm bg-warm text-warm-foreground"
                  : number < current
                    ? "border-primary bg-primary text-white"
                    : number === current
                      ? "border-2 border-primary text-blue-700"
                      : "border-slate-300 text-slate-600",
              )}
            >
              {number}
            </li>
          );
        })}
      </ol>
      <ul className="flex flex-wrap justify-center gap-4 text-[13px] text-slate-700">
        {legend.map(({ label, swatch }) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className={cn("size-3.5 rounded border", swatch)} aria-hidden /> {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
