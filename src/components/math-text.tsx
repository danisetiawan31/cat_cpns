"use client";

import { lazy, Suspense } from "react";

import { splitMath } from "@/lib/quiz/math";

const MathFormula = lazy(() => import("./math-formula"));

/**
 * Teks soal yang boleh berisi rumus LaTeX. Teks tanpa rumus tampil persis seperti biasa.
 * `inline` memaksa rumus blok ikut sebaris, untuk ringkasan satu baris.
 */
export function MathText({ text, inline = false }: { text: string; inline?: boolean }) {
  return splitMath(text).map((segment, i) =>
    segment.math ? (
      <Suspense key={i} fallback={segment.source}>
        <MathFormula tex={segment.value} display={segment.display && !inline} />
      </Suspense>
    ) : (
      segment.value
    ),
  );
}
