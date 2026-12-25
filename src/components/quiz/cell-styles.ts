// Warna kotak nomor per hasil; dipakai di peta jawaban dan daftar soal pembahasan.
// Yang salah diberi garis tepi, supaya beda dari yang benar bukan cuma warnanya.
export const outcomeCellClass = {
  correct: "border-transparent bg-green-100 text-green-800",
  wrong: "border-destructive bg-red-100 text-red-800",
  empty: "border-transparent bg-slate-200 text-slate-600",
};

// TKP tidak punya jawaban salah: yang bukan skor tertinggi diwarnai kuning, bukan merah.
export const scoredCellClass = { ...outcomeCellClass, wrong: "border-amber-600 bg-amber-100 text-amber-900" };
