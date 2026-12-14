import { cn } from "cn";
import { CheckIcon } from "lucide-react";

import { cardClass } from "@/components/card";
import { SkdBar, skdColors } from "@/components/skd-sections";
import { Button } from "@/components/ui/button";
import { SKD_OUTLINE } from "@/lib/config";
import { SUBJECT } from "@/lib/site";
import { NightPanel } from "./card-parts";
import { SkbLink } from "./skb-link";
import type { TryoutInfo } from "./tryout-intro";

const card = cn(cardClass, "flex flex-col overflow-hidden");
const badge = "inline-block self-start rounded-full px-3 py-1 text-xs font-bold";
const body = "flex flex-1 flex-col gap-4 p-5 sm:p-6";

function Stats({ items, onDark = false }: { items: { value: number; label: string }[]; onDark?: boolean }) {
  return (
    <ul className="grid grid-cols-3 gap-2.5">
      {items.map(({ value, label }) => (
        <li key={label} className={cn("rounded-2xl border px-3.5 py-3", onDark ? "border-white/15 bg-white/10" : "border-slate-200 bg-white")}>
          <span className="block text-2xl leading-tight font-extrabold tracking-tight tabular-nums sm:text-[32px]">{value}</span>
          <span className={cn("block text-xs", onDark ? "text-indigo-200" : "text-slate-600")}>{label}</span>
        </li>
      ))}
    </ul>
  );
}

export function SkbCard({ info }: { info: TryoutInfo }) {
  const { questionCount, fullCount, fullMinutes, correctScore } = info;
  const [exam, position] = SUBJECT.split(" · ");
  const filled = fullCount > 0 ? Math.round((questionCount / fullCount) * 100) : 0;
  const rules = [`Benar ${correctScore} poin, salah atau kosong 0`, "Tanpa ambang batas", "Pembahasan muncul setelah selesai"];

  return (
    <section aria-labelledby="kartu-skb" className={card}>
      <NightPanel className="items-stretch justify-start gap-4 text-left">
        <p className={cn(badge, "relative bg-warm text-[#422006]")}>{questionCount > 0 ? "Siap dikerjakan" : "Menunggu soal"}</p>
        <div className="relative">
          <h2 id="kartu-skb" className="text-2xl font-extrabold tracking-tight">
            {exam} {position}
          </h2>
          <p className="text-sm text-indigo-200">Seleksi Kompetensi Bidang, Ahli Pertama</p>
        </div>
        <div className="relative">
          <Stats
            onDark
            items={[
              { value: fullCount, label: "soal" },
              { value: fullMinutes, label: "menit" },
              { value: fullCount * correctScore, label: "nilai tertinggi" },
            ]}
          />
        </div>
      </NightPanel>

      <div className={body}>
        <div className="flex flex-1 flex-col gap-2.5">
          <p className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-bold">Bank soal terisi</span>
            <span className="text-[13px] text-slate-600 tabular-nums">
              {questionCount} dari {fullCount} soal
            </span>
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden>
            <div className="h-full rounded-full bg-primary" style={{ width: `${filled}%` }} />
          </div>
          {questionCount > 0 && questionCount < fullCount && (
            <p className="text-[13px] text-slate-600">Tryout saat ini berisi {questionCount} soal dengan waktu yang disesuaikan.</p>
          )}
          <ul className="mt-1 flex flex-col gap-2 border-t pt-3 text-sm">
            {rules.map((rule) => (
              <li key={rule} className="flex items-center gap-2.5">
                <CheckIcon className="size-4 shrink-0 text-success" aria-hidden />
                {rule}
              </li>
            ))}
          </ul>
        </div>
        {questionCount > 0 ? (
          <SkbLink />
        ) : (
          <Button disabled className="w-full rounded-full">
            Belum ada soal
          </Button>
        )}
      </div>
    </section>
  );
}

export function SkdCard() {
  const { questionCount, durationMinutes, maxScore, sections } = SKD_OUTLINE;

  return (
    <section aria-labelledby="kartu-skd" className={card}>
      <div className="flex flex-col gap-4 bg-indigo-50 p-6">
        <p className={cn(badge, "bg-white text-indigo-800")}>Segera</p>
        <div>
          <h2 id="kartu-skd" className="text-2xl font-extrabold tracking-tight">
            SKD
          </h2>
          <p className="text-sm text-slate-600">Seleksi Kompetensi Dasar</p>
        </div>
        <Stats
          items={[
            { value: questionCount, label: "soal" },
            { value: durationMinutes, label: "menit" },
            { value: maxScore, label: "nilai tertinggi" },
          ]}
        />
      </div>

      <div className={body}>
        <div className="flex flex-1 flex-col gap-2.5">
          <SkdBar />
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-600">
              <tr>
                <th scope="col" className="pb-1 text-left font-normal">
                  Materi
                </th>
                <th scope="col" className="pb-1 text-right font-normal">
                  Soal
                </th>
                <th scope="col" className="pb-1 text-right font-normal">
                  Ambang batas
                </th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {sections.map((section) => (
                <tr key={section.code} className="border-t">
                  <th scope="row" className="py-2 text-left font-normal">
                    <span className={cn("mr-2 inline-block size-2.5 rounded-[3px]", skdColors[section.code].onLight)} aria-hidden />
                    <strong>{section.code}</strong> {section.name}
                  </th>
                  <td className="py-2 text-right">{section.questions}</td>
                  <td className="py-2 text-right font-bold">{section.passingScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-slate-600">Ambang batas formasi umum, Kepmenpanrb 674/2026.</p>
        </div>
        <Button disabled variant="secondary" className="h-9 w-full rounded-full">
          Segera
        </Button>
      </div>
    </section>
  );
}
