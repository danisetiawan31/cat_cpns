"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { MAIN_TEST_TYPE } from "@/lib/config";
import type { Attempt } from "@/lib/tryout/attempt";
import { unfinished } from "@/lib/tryout/screen";
import { useAttempt } from "./attempt-store";
import { nightButtonClass } from "./card-parts";
import { useSecondsLeft } from "./use-seconds-left";

const labels = { running: "Lanjutkan tryout SKB", expired: "Lihat nilai tryout SKB" };

/** Tombol kartu SKB; labelnya mengikuti tryout yang belum ditutup, bila ada. Tryout baru butuh soal yang cukup. */
export function SkbLink({ ready }: { ready: boolean }) {
  const attempt = useAttempt(MAIN_TEST_TYPE);
  if (attempt) return <Resume attempt={attempt} />;
  if (!ready)
    return (
      <Button disabled className="w-full rounded-full">
        Menunggu soal
      </Button>
    );
  return <Open label="Buka tryout SKB" />;
}

function Resume({ attempt }: { attempt: Attempt }) {
  const state = unfinished(attempt, useSecondsLeft(attempt));
  return <Open label={state ? labels[state] : "Buka tryout SKB"} />;
}

function Open({ label }: { label: string }) {
  return (
    <Link href={`/tryout/${MAIN_TEST_TYPE}`} className={buttonVariants({ className: nightButtonClass })}>
      {label}
    </Link>
  );
}
