"use server";

import { requireAdmin } from "@/lib/auth";
import { IMAGE_BUCKET, imageBaseUrl } from "@/lib/questions/images";
import { checkImageFile, IMAGE_TYPES, type ImageFileInfo } from "@/lib/questions/image-file";
import { createServiceClient } from "@/lib/supabase/service";

export type ImageUpload =
  | { error: string }
  | { error: null; path: string; token: string; url: string };

// Berkasnya tidak lewat sini (Server Action dibatasi 1 MB): server hanya memeriksa
// admin, jenis, dan ukuran, lalu memberi izin unggah sekali pakai ke Storage.
export async function createImageUpload(file: ImageFileInfo, name: string): Promise<ImageUpload> {
  await requireAdmin();
  const problem = checkImageFile(file);
  if (problem) return { error: problem };

  // Nama dari isi gambar (imageStorageName), jadi mengunggah ulang berarti menimpa isi yang sama.
  if (!/^[0-9a-f]{64}\.[a-z]+$/.test(name) || !name.endsWith(`.${IMAGE_TYPES[file.type]}`)) {
    return { error: "Nama gambar tidak sah." };
  }
  const path = name;
  const service = await createServiceClient();
  const { data, error } = await service.storage.from(IMAGE_BUCKET).createSignedUploadUrl(path, { upsert: true });
  if (error) return { error: `Gagal menyiapkan unggahan: ${error.message}` };

  return { error: null, path, token: data.token, url: `${imageBaseUrl()}${path}` };
}
