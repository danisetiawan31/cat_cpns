import "server-only";
import { createClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import type { Database } from "./database.types";

// Client dengan secret key: melewati aturan akses database (RLS).
// Hanya untuk membacakan soal terverifikasi kepada peserta yang tidak punya akun.
// Halaman admin tetap memakai createClient() di server.ts.
export async function createServiceClient() {
  // Sama seperti server.ts: tunda sampai ada permintaan nyata.
  await io();
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY belum diisi di .env.local (lihat README.md).");

  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
