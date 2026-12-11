import type { Metadata } from "next";
import { SignOutButton } from "@/app/admin/sign-out-button";

export const metadata: Metadata = { title: "Bukan Admin · Latihan CAT" };

export default function NotAdminPage() {
  return (
    <main className="mx-auto flex flex-1 flex-col items-center justify-center gap-4 px-6">
      <p>Akun ini bukan admin.</p>
      <SignOutButton />
    </main>
  );
}
