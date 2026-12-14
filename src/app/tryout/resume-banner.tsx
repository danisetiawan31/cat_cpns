"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { MAIN_TEST_TYPE } from "@/lib/config";
import { formatClock, type Attempt } from "@/lib/tryout/attempt";
import { useAttempt } from "./attempt-store";
import { useSecondsLeft } from "./use-seconds-left";

/** Pengingat di beranda: ada tryout yang belum selesai di browser ini. */
export function ResumeBanner() {
  const attempt = useAttempt(MAIN_TEST_TYPE);
  if (!attempt || attempt.finishedAt !== null) return null;
  return <Banner attempt={attempt} />;
}

function Banner({ attempt }: { attempt: Attempt }) {
  const left = useSecondsLeft(attempt);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 md:px-6">
      <div className="flex items-center justify-between gap-3 rounded-xl bg-warm-soft px-4 py-3 text-warm-foreground">
        <p>
          <strong className="block">{left > 0 ? "Tryout kamu masih berjalan" : "Waktu tryout kamu sudah habis"}</strong>
          <span className="text-sm tabular-nums">
            {left > 0 ? `Sisa waktu ${formatClock(left)}` : "Jawabanmu masih tersimpan."}
          </span>
        </p>
        <Link href={`/tryout/${MAIN_TEST_TYPE}`} className={buttonVariants({ className: "shrink-0 rounded-full md:h-9" })}>
          {left > 0 ? "Lanjutkan" : "Lihat nilai"}
        </Link>
      </div>
    </div>
  );
}
