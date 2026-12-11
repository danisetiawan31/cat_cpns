"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(
  _previous: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (error) {
    // Salah isi dibedakan dari server yang tidak bisa dihubungi, supaya tidak membingungkan.
    return {
      error:
        error.code === "invalid_credentials"
          ? "Email atau password salah."
          : `Tidak bisa masuk: ${error.message}`,
    };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
