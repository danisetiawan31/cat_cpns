import { BookOpenIcon, ClockIcon } from "lucide-react";

import { ModeCard } from "@/components/home/mode-card";

export function ModeSection({ questionCount, durationMinutes }: { questionCount: number; durationMinutes: number }) {
  return (
    <section id="mode" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 pt-11 md:px-6 md:pt-18">
      <h2 className="mb-5 text-[1.375rem] leading-tight font-extrabold tracking-tight md:text-[1.625rem]">
        Latihan dulu atau langsung tryout?
      </h2>
      <div className="grid gap-6 md:grid-cols-2">
        <ModeCard
          tone="primary"
          icon={BookOpenIcon}
          title="Latihan"
          subtitle="Untuk memahami materi"
          rows={[
            { label: "Waktu", value: "Tanpa timer" },
            { label: "Soal", value: "Satu topik pilihanmu" },
            { label: "Pembahasan", value: "Langsung setelah menjawab" },
          ]}
          actionLabel="Pilih topik"
          href="/latihan"
        />
        <ModeCard
          tone="dark"
          icon={ClockIcon}
          title="Tryout"
          subtitle="Untuk mengukur kesiapan"
          rows={[
            { label: "Waktu", value: `${durationMinutes} menit` },
            { label: "Soal", value: `${questionCount} soal dari semua topik` },
            { label: "Pembahasan", value: "Setelah selesai" },
          ]}
          actionLabel="Mulai tryout"
          href="/tryout"
        />
      </div>
    </section>
  );
}
