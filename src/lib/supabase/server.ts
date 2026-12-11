import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "./database.types";

// Client untuk Server Component dan Server Action, memakai sesi pengguna
// yang login, sehingga aturan akses database (RLS) berlaku.
export async function createClient() {
  // Pustaka Supabase membaca jam (Date.now) untuk memeriksa masa berlaku sesi.
  // io() menunda kode setelahnya sampai ada permintaan nyata, supaya tidak
  // dijalankan saat Next.js menyiapkan halaman di muka (Partial Prefetching).
  await io();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Server Component tidak boleh menulis cookie; sesi disegarkan di proxy.ts.
          }
        },
      },
    },
  );
}
