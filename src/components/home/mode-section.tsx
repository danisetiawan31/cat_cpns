import { BookOpenIcon, ClockIcon } from "lucide-react";

import { ModeCard } from "@/components/home/mode-card";
import { SectionHeading } from "@/components/home/section-heading";

export function ModeSection({ questionCount, durationMinutes }: { questionCount: number; durationMinutes: number }) {
  return (
    <section id="mode" className="scroll-mt-4 bg-primary-soft/60 py-16">
      <div className="mx-auto w-full max-w-6xl px-4 md:px-6">
        <SectionHeading eyebrow="Cara berlatih" title="Belajar dulu, baru uji diri" />
        <div className="grid gap-6 md:grid-cols-2">
          <ModeCard
            tone="primary"
            icon={BookOpenIcon}
            title="Latihan"
            subtitle="Untuk memahami materi"
            points={["Tidak ada timer", "Pilih topik sesukamu", "Pembahasan muncul setelah menjawab"]}
            actionLabel="Mulai latihan"
            href="#topik"
          />
          <ModeCard
            tone="dark"
            icon={ClockIcon}
            title="Tryout"
            subtitle="Untuk merasakan ujian"
            points={[
              `${questionCount} soal dalam ${durationMinutes} menit`,
              "Boleh lewati dan kembali lagi",
              "Skor dan pembahasan di akhir",
            ]}
            actionLabel="Mulai tryout"
            href="/tryout"
          />
        </div>
      </div>
    </section>
  );
}
