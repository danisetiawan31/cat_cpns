import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk Admin · Latihan CAT" };

export default function LoginPage() {
  return (
    <main className="flex w-full flex-1 flex-col items-center justify-center bg-muted px-4 py-10">
      <div className="flex w-full max-w-100 flex-col gap-4 rounded-2xl border bg-card p-8">
        <Logo />
        <h1 className="text-2xl font-bold">Masuk Admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}
