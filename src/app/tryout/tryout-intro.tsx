"use client";

import { BookOpenIcon, ClockIcon, ListChecksIcon, SaveIcon, TargetIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { SUBJECT } from "@/lib/site";
import { createAttempt, dayLabel, grade, type Attempt } from "@/lib/tryout/attempt";
import { RESULT_HASH } from "@/lib/tryout/screen";
import { startTryout } from "./actions";
import { saveAttempt } from "./attempt-store";
import { BrandPage } from "./brand-page";
import { recordScore } from "./history-store";
import { showHash } from "./use-hash";

export type TryoutInfo = { questionCount: number; durationSeconds: number; fullCount: number; correctScore: number };

/** `last` adalah tryout sebelumnya yang sudah dinilai, bila ada. */
export function TryoutIntro({ info, last }: { info: TryoutInfo; last: Attempt | null }) {
  const [starting, setStarting] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function start() {
    setStarting(true);
    setFailure(null);
    try {
      const response = await startTryout();
      // Waktu mulai berjalan sejak soal diterima.
      if (response.ok) {
        // Nilai lama dicatat dulu, karena tryout baru menggantikannya.
        if (last) recordScore(last);
        saveAttempt(createAttempt(response.paper, Date.now()));
      } else setFailure(response.message);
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
    { icon: TargetIcon, text: `Benar +${info.correctScore}, salah atau kosong 0. Tidak ada nilai minus.` },
    { icon: SaveIcon, text: "Jawaban tersimpan begitu dipilih dan boleh diganti" },
    { icon: BookOpenIcon, text: "Nilai dan pembahasan muncul setelah selesai" },
  ];

  return (
    <BrandPage>
      <div>
        <p className="text-sm font-semibold text-blue-700">Tryout {SUBJECT}</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Siap mencoba?</h1>
      </div>

      <ul className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-sm">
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

      {last && <LastResult attempt={last} />}

      <div className="flex flex-col gap-2">
        <Button className="h-11" disabled={starting} onClick={() => void start()}>
          {starting ? "Menyiapkan soal..." : last ? "Mulai tryout baru" : "Mulai tryout"}
        </Button>
        {last && (
          <p className="text-center text-sm text-muted-foreground">
            Pembahasan lama diganti; nilainya tetap ada di riwayat.
          </p>
        )}
        {failure && (
          <p role="alert" className="text-sm text-destructive">
            {failure}
          </p>
        )}
      </div>
    </BrandPage>
  );
}

function LastResult({ attempt }: { attempt: Attempt }) {
  const [now] = useState(() => Date.now());
  const { score, maxScore } = grade(attempt);

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-5 py-3">
      <p>
        Tryout terakhir: <strong className="tabular-nums">{score}</strong> dari {maxScore}
        <span className="block text-sm text-muted-foreground">{dayLabel(attempt.finishedAt ?? attempt.endsAt, now)}</span>
      </p>
      <Button variant="outline" className="h-11 shrink-0" onClick={() => showHash(RESULT_HASH)}>
        Lihat hasil
      </Button>
    </div>
  );
}
