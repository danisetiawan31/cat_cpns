// Gambar soal dan opsi disimpan di bucket Storage ini (dibuat oleh migrasi gambar_soal).
export const IMAGE_BUCKET = "question-images";

/** Awalan alamat publik gambar soal; hanya alamat berawalan ini yang diterima di soal. */
export function imageBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL belum diisi di .env.local (lihat README.md).");
  return `${url.replace(/\/$/, "")}/storage/v1/object/public/${IMAGE_BUCKET}/`;
}
