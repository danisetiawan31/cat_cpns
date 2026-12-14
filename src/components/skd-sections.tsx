import { cn } from "cn";

import { SKD_OUTLINE } from "@/lib/config";

// Warna tiap materi SKD: terang untuk latar gelap, pekat untuk latar putih.
export const skdColors: Record<string, { onDark: string; onLight: string }> = {
  TWK: { onDark: "bg-blue-400", onLight: "bg-blue-600" },
  TIU: { onDark: "bg-violet-400", onLight: "bg-violet-600" },
  TKP: { onDark: "bg-amber-300", onLight: "bg-amber-700" },
};

/** Perbandingan jumlah soal tiap materi SKD. */
export function SkdBar({ onDark = false, className }: { onDark?: boolean; className?: string }) {
  const { questionCount, sections } = SKD_OUTLINE;
  const label = sections.map((section) => `${section.code} ${section.questions}`).join(", ");

  return (
    <div role="img" aria-label={`Komposisi ${questionCount} soal SKD: ${label}`} className={cn("flex h-2.5 gap-0.75 overflow-hidden rounded-full", className)}>
      {sections.map((section) => (
        <span
          key={section.code}
          className={skdColors[section.code][onDark ? "onDark" : "onLight"]}
          style={{ flex: section.questions }}
        />
      ))}
    </div>
  );
}
