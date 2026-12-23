"use client";

import katex from "katex";

/** Satu rumus. Dipisah dari `MathText` supaya KaTeX baru diunduh bila soalnya memang berisi rumus. */
export default function MathFormula({ tex, display }: { tex: string; display: boolean }) {
  // Tanpa `trust`, perintah yang menyentuh tautan atau gambar ditolak. Rumus yang salah tulis
  // ditampilkan merah apa adanya, tidak membuat halaman gagal.
  const html = katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    strict: "ignore",
    maxSize: 20,
    maxExpand: 200,
  });

  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
