// Menyusun isian form menjadi bentuk yang sama dengan soal dari file impor.
export function questionFromForm(formData: FormData) {
  // Browser mengirim ganti baris sebagai CRLF. Disamakan, karena soal yang
  // isinya dianggap berubah dikembalikan ke draf oleh database.
  const field = (name: string) => String(formData.get(name) ?? "").replace(/\r\n/g, "\n");

  const options = ["A", "B", "C", "D", "E"].map((letter) => {
    // Isian skor hanya ada untuk topik TKP.
    const score = field(`score_${letter}`);
    return { text: field(`option_${letter}`), image_url: field(`image_${letter}`), ...(score && { score: Number(score) }) };
  });
  if (!options[4].text.trim() && !options[4].image_url.trim()) options.pop();

  return {
    topic_code: field("topic_code"),
    body: field("body"),
    image_url: field("image_url"),
    options,
    answer_key: field("answer_key"),
    explanation: field("explanation"),
    source_code: field("source_code"),
    source_detail: field("source_detail"),
  };
}
