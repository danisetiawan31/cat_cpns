import { BookOpenIcon, ClockIcon } from "lucide-react";

import { ModeCard } from "@/components/home/mode-card";
import type { HomeData } from "@/lib/practice/types";
import { tryoutOffer } from "@/lib/tryout/select";

export function ModeSection({ testType, topics }: HomeData) {
  const full = tryoutOffer(testType, topics).questionCount >= testType.questionCount;

  return (
    <section id="mode" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 pt-11 md:px-6 md:pt-14">
      <h2 className="mb-4.5 text-[1.375rem] leading-tight font-extrabold tracking-tight md:text-[1.625rem]">
        Latihan dulu atau langsung tryout?
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <ModeCard
          icon={BookOpenIcon}
          tile="bg-blue-600"
          title="Latihan"
          subtitle="Untuk memahami materi"
          rows={[
            { label: "Waktu", value: "Tanpa timer" },
            { label: "Soal", value: "Satu topik pilihanmu" },
            { label: "Pembahasan", value: "Langsung setelah menjawab" },
          ]}
          actionLabel="Pilih topik"
          href="/latihan"
          variant="outline"
        />
        <ModeCard
          icon={ClockIcon}
          tile="bg-[#312e81]"
          title="Tryout"
          subtitle="Untuk mengukur kesiapan"
          rows={[
            { label: "Waktu", value: full ? `${testType.durationMinutes} menit` : `${testType.durationMinutes} menit saat bank soal penuh` },
            { label: "Soal", value: `${testType.questionCount} soal dari semua topik` },
            { label: "Pembahasan", value: "Setelah selesai" },
          ]}
          actionLabel="Mulai tryout"
          href="/tryout"
          variant="solid"
        />
      </div>
    </section>
  );
}
