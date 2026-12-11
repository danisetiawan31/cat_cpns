import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Dipakai di layout, di setiap halaman yang membaca data admin, dan di awal
// setiap Server Action. Layout dan halaman dirender berbarengan, jadi keduanya
// harus mengalihkan ke tempat yang sama.
export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;
  if (!userId) redirect("/admin/login");

  const { data: row, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`Gagal memeriksa hak admin: ${error.message}`);
  if (!row) redirect("/admin/bukan-admin");

  return supabase;
}
