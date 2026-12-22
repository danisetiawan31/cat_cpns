import { createClient } from "@supabase/supabase-js";
import { imageStorageName } from "@/lib/questions/image-file";
import { IMAGE_BUCKET } from "@/lib/questions/images";
import { createImageUpload } from "./image-actions";

/** Mengunggah satu gambar ke Storage lewat izin dari server; hasilnya alamat publik gambar. Dipanggil dari browser. */
export async function uploadImage(file: File): Promise<string> {
  const prepared = await createImageUpload({ type: file.type, size: file.size }, await imageStorageName(file));
  if (prepared.error !== null) throw new Error(prepared.error);

  const storage = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage;
  const { error } = await storage.from(IMAGE_BUCKET).uploadToSignedUrl(prepared.path, prepared.token, file);
  if (error) throw new Error(`Gagal mengunggah: ${error.message}`);
  return prepared.url;
}
