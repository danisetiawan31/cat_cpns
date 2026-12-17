import { describe, expect, it } from "vitest";
import { parseExplanation } from "./explanation";

const GULA =
  "Jawaban: D. Misal gula g dan beras b. 3g + 2b = 78.000 dan 2g + 3b = 82.000. Kalikan: 9g + 6b = 234.000 dan 4g + 6b = 164.000. " +
  "Kurangkan: 5g = 70.000, g = 14.000. Maka 2b = 78.000 − 42.000 = 36.000, b = 18.000. " +
  "Jebakan: Rp14.000 adalah harga gula. Pastikan yang ditanyakan beras. " +
  "Cek: 2 × 14.000 + 3 × 18.000 = 82.000. " +
  "Trik: Samakan salah satu koefisien, kurangkan, lalu uji ke persamaan kedua.";

describe("parseExplanation", () => {
  it("memisahkan jawaban, langkah, jebakan, cek, dan trik dari pembahasan satu paragraf", () => {
    const parsed = parseExplanation(GULA);

    expect(parsed.answer).toBe("D");
    expect(parsed.notes).toEqual([
      { lead: "Hati-hati:", text: "Rp14.000 adalah harga gula. Pastikan yang ditanyakan beras." },
      { lead: "Cek ulang:", text: "2 × 14.000 + 3 × 18.000 = 82.000." },
      { lead: "Trik:", text: "Samakan salah satu koefisien, kurangkan, lalu uji ke persamaan kedua." },
    ]);
  });

  it("memecah langkah menjadi beberapa paragraf pendek tanpa mengubah isinya", () => {
    const { paragraphs } = parseExplanation(GULA);

    expect(paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(paragraphs.join(" ")).toBe(
      "Misal gula g dan beras b. 3g + 2b = 78.000 dan 2g + 3b = 82.000. Kalikan: 9g + 6b = 234.000 dan 4g + 6b = 164.000. " +
        "Kurangkan: 5g = 70.000, g = 14.000. Maka 2b = 78.000 − 42.000 = 36.000, b = 18.000.",
    );
  });

  it("tidak memotong angka yang memakai titik pemisah ribuan atau jam", () => {
    const { paragraphs } = parseExplanation(
      "Jawaban: C. Pukul 08.00–10.00 loket 1 melayani 24 orang. Sisa 90. Setelah dua loket buka, laju 12 + 18 = 30 per jam. " +
        "Sisa 90 ÷ 30 = 3 jam. Selesai 10.00 + 3 jam = 13.00. Jebakan: 12.00 muncul bila 114 dibagi 30.",
    );

    const text = paragraphs.join(" ");
    expect(text).toContain("08.00–10.00");
    expect(text).toContain("10.00 + 3 jam = 13.00");
    for (const paragraph of paragraphs) expect(paragraph).toMatch(/[.!?]$/);
  });

  it("membiarkan penjelasan pendek tetap satu paragraf", () => {
    const parsed = parseExplanation(
      "Jawaban: D. UUD 1945 diubah empat kali: 1999, 2000, 2001, dan 2002. Jebakan: Tiga kali atau lima kali sering dipilih karena ragu dengan hitungan tahunnya.",
    );

    expect(parsed.answer).toBe("D");
    expect(parsed.paragraphs).toEqual(["UUD 1945 diubah empat kali: 1999, 2000, 2001, dan 2002."]);
    expect(parsed.notes).toHaveLength(1);
  });

  it("menyimpan label lain seperti Hubungan dan Aturan di dalam isi", () => {
    const parsed = parseExplanation(
      "Jawaban: B. Hubungan: gambar berputar 90° searah jarum jam. Gambar ketiga diputar dengan cara yang sama. Jebakan: tidak diputar.",
    );

    expect(parsed.answer).toBe("B");
    expect(parsed.paragraphs[0]).toMatch(/^Hubungan: gambar berputar/);
    expect(parsed.notes).toEqual([{ lead: "Hati-hati:", text: "tidak diputar." }]);
  });

  it("hanya menganggap label di awal kalimat, bukan kata yang kebetulan sama di tengah kalimat", () => {
    const parsed = parseExplanation("Jawaban: A. Hasil Cek: benar karena selisihnya nol.");

    expect(parsed.answer).toBe("A");
    expect(parsed.notes).toEqual([]);
    expect(parsed.paragraphs).toEqual(["Hasil Cek: benar karena selisihnya nol."]);
  });

  it("menampilkan teks tanpa label apa adanya", () => {
    expect(parseExplanation("Ibu kota negara adalah Jakarta.")).toEqual({
      paragraphs: ["Ibu kota negara adalah Jakarta."],
      answer: null,
      notes: [],
    });
  });

  it("menghormati baris baru yang ditulis admin dan tidak mengubah isinya", () => {
    const parsed = parseExplanation("Jawaban: A. Langkah pertama.\n\nJebakan: jangan tergesa.");

    expect(parsed).toEqual({
      paragraphs: ["Jawaban: A. Langkah pertama.", "Jebakan: jangan tergesa."],
      answer: null,
      notes: [],
    });
  });

  it("tidak membuat paragraf kosong bila hanya ada huruf jawaban", () => {
    expect(parseExplanation("Jawaban: D.")).toEqual({ paragraphs: [], answer: "D", notes: [] });
  });
});
