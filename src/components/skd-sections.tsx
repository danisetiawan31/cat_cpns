import { cn } from "cn";

import type { Section } from "@/lib/practice/types";

// Warna tiap materi SKD: terang untuk latar gelap, pekat untuk latar putih.
export const skdColors: Record<string, { onDark: string; onLight: string; text: string }> = {
  TWK: { onDark: "bg-blue-400", onLight: "bg-blue-600", text: "text-blue-700" },
  TIU: { onDark: "bg-violet-400", onLight: "bg-violet-600", text: "text-violet-700" },
  TKP: { onDark: "bg-amber-300", onLight: "bg-amber-700", text: "text-amber-700" },
};

/** Perbandingan jumlah soal tiap materi SKD. */
export function SkdBar({
  sections,
  questionCount,
  onDark = false,
  className,
}: {
  sections: Section[];
  questionCount: number;
  onDark?: boolean;
  className?: string;
}) {
  const label = sections.map((section) => `${section.code} ${section.questionCount}`).join(", ");

  return (
    <div role="img" aria-label={`Komposisi ${questionCount} soal SKD: ${label}`} className={cn("flex h-2.5 gap-0.75 overflow-hidden rounded-full", className)}>
      {sections.map((section) => (
        <span
          key={section.code}
          className={skdColors[section.code][onDark ? "onDark" : "onLight"]}
          style={{ flex: section.questionCount }}
        />
      ))}
    </div>
  );
}
