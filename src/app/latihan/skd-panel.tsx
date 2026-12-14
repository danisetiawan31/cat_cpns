import { cn } from "cn";

import { NightPanel } from "@/app/tryout/card-parts";
import { SkdBar, skdColors } from "@/components/skd-sections";
import { SKD_OUTLINE } from "@/lib/config";

/** SKD yang belum bisa dilatih: tetap tampil dengan isinya, supaya peserta tahu apa yang menyusul. */
export function SkdPanel() {
  return (
    <section aria-labelledby="latihan-skd">
      <NightPanel className="items-stretch justify-start gap-4 rounded-3xl text-left">
        <div className="relative flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h2 id="latihan-skd" className="text-lg font-bold">
              SKD, Seleksi Kompetensi Dasar
            </h2>
            <p className="text-[13px] text-indigo-200">
              Latihan TWK, TIU, dan TKP sedang disiapkan. Ujian aslinya {SKD_OUTLINE.questionCount} soal.
            </p>
          </div>
          <p className="rounded-full bg-warm px-3 py-1 text-xs font-bold text-[#422006]">Segera</p>
        </div>
        <ul className="relative grid gap-3 sm:grid-cols-3">
          {SKD_OUTLINE.sections.map((section) => (
            <li key={section.code} className="flex flex-col gap-1.5 rounded-2xl border border-white/15 bg-white/10 p-4">
              <span className="flex items-center gap-2 text-[13px] font-extrabold">
                <span className={cn("size-2.5 rounded-[3px]", skdColors[section.code].onDark)} aria-hidden />
                {section.code}
              </span>
              <span className="text-[30px] leading-tight font-extrabold tabular-nums">
                {section.questions}
                <span className="text-[13px] font-semibold text-indigo-200"> soal</span>
              </span>
              <span className="text-[13px] text-indigo-100">{section.name}</span>
            </li>
          ))}
        </ul>
        <SkdBar onDark className="relative h-2" />
      </NightPanel>
    </section>
  );
}
