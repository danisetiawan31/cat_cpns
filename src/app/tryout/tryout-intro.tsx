"use client";

import { ArrowLeftIcon, BookOpenIcon, ClockIcon, ListChecksIcon, SaveIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { createAttempt } from "@/lib/tryout/attempt";
import { startTryout } from "./actions";
import { saveAttempt } from "./attempt-store";

export type TryoutInfo = { questionCount: number; durationSeconds: number; fullCount: number };

export function TryoutIntro({ info }: { info: TryoutInfo }) {
  const [starting, setStarting] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function start() {
    setStarting(true);
    setFailure(null);
    try {
      const response = await startTryout();
      // Waktu mulai berjalan sejak soal diterima.
      if (response.ok) saveAttempt(createAttempt(response.paper, Date.now()));
      else setFailure(response.message);
    } catch {
      setFailure("Koneksi terputus. Coba mulai lagi.");
    } finally {
      setStarting(false);
    }
  }

  if (info.questionCount === 0) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <h1 className="text-2xl font-bold">Belum ada soal</h1>
        <p className="text-muted-foreground">Tryout bisa dimulai setelah soal ditambahkan.</p>
        <Link href="/" className={buttonVariants({ className: "mt-3" })}>
          Ke beranda
        </Link>
      </main>
    );
  }

  const rules = [
    { icon: ListChecksIcon, text: `${info.questionCount} soal campuran dari semua topik` },
    { icon: ClockIcon, text: `${info.durationSeconds / 60} menit, selesai sendiri saat waktu habis` },
    { icon: SaveIcon, text: "Jawaban tersimpan begitu dipilih dan boleh diganti" },
    { icon: BookOpenIcon, text: "Nilai dan pembahasan muncul setelah selesai" },
  ];

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
      <Link href="/" className="flex min-h-11 items-center gap-2 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" aria-hidden /> Ke beranda
      </Link>
      <div>
        <p className="text-sm font-semibold text-primary">Tryout</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Siap mencoba?</h1>
      </div>

      <ul className="flex flex-col gap-3 rounded-xl border p-5">
        {rules.map((rule) => (
          <li key={rule.text} className="flex items-start gap-3">
            <rule.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            {rule.text}
          </li>
        ))}
      </ul>

      {info.questionCount < info.fullCount && (
        <p className="rounded-lg bg-warm-soft px-4 py-3 text-sm text-warm-foreground">
          Bank soal baru berisi {info.questionCount} soal, jadi tryout ini lebih pendek. Tryout penuh berisi {info.fullCount}{" "}
          soal.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Button className="h-11" disabled={starting} onClick={() => void start()}>
          {starting ? "Menyiapkan soal..." : "Mulai tryout"}
        </Button>
        {failure && (
          <p role="alert" className="text-sm text-destructive">
            {failure}
          </p>
        )}
      </div>
    </main>
  );
}
