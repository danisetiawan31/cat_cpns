// Menyusun isian form menjadi bentuk yang sama dengan soal dari file impor.
export function questionFromForm(formData: FormData) {
  // Browser mengirim ganti baris sebagai CRLF. Disamakan, karena soal yang
  // isinya dianggap berubah dikembalikan ke draf oleh database.
  const field = (name: string) => String(formData.get(name) ?? "").replace(/\r\n/g, "\n");

  const options = ["A", "B", "C", "D", "E"].map((letter) => field(`option_${letter}`));
  if (!options[4].trim()) options.pop();

  return {
    topic_code: field("topic_code"),
    difficulty: field("difficulty"),
    body: field("body"),
    options,
    answer_key: field("answer_key"),
    explanation: field("explanation"),
    source_code: field("source_code"),
    source_detail: field("source_detail"),
  };
}
