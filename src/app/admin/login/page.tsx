import type { Metadata } from "next";
import Link from "next/link";
import { adminCard } from "@/components/card";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk Admin · Latihan CAT" };

export default function LoginPage() {
  return (
    // Dua cahaya pudar: biru di kanan atas, persik di kiri bawah.
    <main className="flex w-full flex-1 flex-col items-center justify-center bg-page bg-[radial-gradient(420px_320px_at_88%_6%,rgb(147_170_255/0.3),transparent_70%),radial-gradient(420px_300px_at_6%_92%,rgb(253_196_150/0.3),transparent_70%)] px-4 py-10">
      <div className={`${adminCard} flex w-full max-w-105 flex-col gap-4.5 rounded-[28px] p-8`}>
        <Logo round />
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">Masuk admin</h1>
          <p className="text-sm text-slate-600">Khusus pengelola bank soal. Peserta tidak perlu akun.</p>
        </div>
        <LoginForm />
        <Link href="/" className="self-center py-2 text-[13px] font-semibold text-blue-700">
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
