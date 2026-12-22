// Aturan berkas gambar soal. Dipakai di server (sebelum memberi izin unggah) dan di browser.
// Batas yang sama dipasang di bucket question-images oleh migrasi gambar_soal.

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** Jenis berkas yang diterima beserta ekstensi namanya di Storage. */
export const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

export type ImageFileInfo = { type: string; size: number };

/**
 * Nama berkas di Storage, dibuat dari isinya (SHA-256): gambar yang sama selalu beralamat sama, sehingga
 * soal bergambar yang diimpor ulang bisa dikenali.
 */
export async function imageStorageName(file: Blob): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  const hash = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hash}.${IMAGE_TYPES[file.type]}`;
}

/** Pesan masalahnya, atau null bila berkas boleh diunggah. */
export function checkImageFile(file: ImageFileInfo): string | null {
  if (!Object.hasOwn(IMAGE_TYPES, file.type)) return "Gambar harus berformat PNG, JPEG, WebP, atau SVG.";
  if (file.size <= 0) return "Berkas gambar kosong.";
  if (file.size > MAX_IMAGE_BYTES) return "Gambar terlalu besar. Batasnya 2 MB.";
  return null;
}
