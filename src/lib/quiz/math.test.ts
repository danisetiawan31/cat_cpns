import { describe, expect, it } from "vitest";

import { parseExplanation } from "./explanation";
import { splitMath } from "./math";

const text = (value: string) => ({ math: false, value });
const math = (value: string, source: string, display = false) => ({ math: true, value, source, display });

describe("splitMath", () => {
  it("membiarkan teks biasa utuh", () => {
    expect(splitMath("√144 + 2⁵ = 44")).toEqual([text("√144 + 2⁵ = 44")]);
    expect(splitMath("")).toEqual([]);
  });

  it("memisahkan rumus di tengah kalimat", () => {
    expect(splitMath("Hasil $\\frac{3}{4}$ dari 8")).toEqual([
      text("Hasil "),
      math("\\frac{3}{4}", "$\\frac{3}{4}$"),
      text(" dari 8"),
    ]);
  });

  it("mengenali $$, \\( \\), dan \\[ \\]", () => {
    expect(splitMath("$$x^2$$")).toEqual([math("x^2", "$$x^2$$", true)]);
    expect(splitMath("\\(x\\)")).toEqual([math("x", "\\(x\\)")]);
    expect(splitMath("\\[x\\]")).toEqual([math("x", "\\[x\\]", true)]);
  });

  it("membuang satu baris baru di sekitar rumus blok supaya tidak jadi baris kosong", () => {
    expect(splitMath("Diketahui:\n$$x$$\nJadi ...")).toEqual([text("Diketahui:"), math("x", "$$x$$", true), text("Jadi ...")]);
    expect(splitMath("a\n\n$$x$$\n\nb")).toEqual([text("a\n"), math("x", "$$x$$", true), text("\nb")]);
  });

  it("tidak menganggap harga sebagai rumus", () => {
    expect(splitMath("Harga $5 dan $10")).toEqual([text("Harga $5 dan $10")]);
    expect(splitMath("Biaya \\$5 per $x$")).toEqual([text("Biaya $5 per "), math("x", "$x$")]);
  });

  it("membiarkan tanda dolar yang tidak berpasangan atau beda baris", () => {
    expect(splitMath("$x belum ditutup")).toEqual([text("$x belum ditutup")]);
    expect(splitMath("$a\nb$")).toEqual([text("$a\nb$")]);
  });
});

describe("parseExplanation dengan rumus", () => {
  it("tidak memotong paragraf di dalam rumus", () => {
    const formula = "$5! (3)$";
    // Hanya pembahasan berlabel yang dibagi menjadi paragraf pendek.
    const { paragraphs } = parseExplanation(`Jawaban: A. ${"a".repeat(130)} ${formula} selesai.`);

    expect(paragraphs.some((paragraph) => paragraph.includes(formula))).toBe(true);
  });

  it("tidak memecah rumus blok yang ditulis beberapa baris", () => {
    const block = "$$\nx = 2\n$$";
    expect(parseExplanation(`Diketahui:\n${block}\nJadi selesai.`).paragraphs).toEqual(["Diketahui:", block, "Jadi selesai."]);
  });
});
