"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { MAIN_TEST_TYPE } from "@/lib/config";
import { useAttempt } from "./attempt-store";
import { nightButtonClass } from "./card-parts";

/** Tombol kartu SKB; menyebut "Lanjutkan" bila ada tryout yang belum selesai. */
export function SkbLink() {
  const attempt = useAttempt(MAIN_TEST_TYPE);
  const running = Boolean(attempt && attempt.finishedAt === null);

  return (
    <Link href={`/tryout/${MAIN_TEST_TYPE}`} className={buttonVariants({ className: nightButtonClass })}>
      {running ? "Lanjutkan tryout SKB" : "Buka tryout SKB"}
    </Link>
  );
}
