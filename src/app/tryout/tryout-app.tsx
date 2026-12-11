"use client";

import { useState } from "react";

import { useAttempt } from "./attempt-store";
import Loading from "./loading";
import { TryoutIntro, type TryoutInfo } from "./tryout-intro";
import { TryoutResult } from "./tryout-result";
import { TryoutReview } from "./tryout-review";
import { TryoutSession } from "./tryout-session";

// Menentukan layar dari tryout yang tersimpan: belum ada, sedang berjalan, atau selesai.
export function TryoutApp({ info }: { info: TryoutInfo }) {
  const attempt = useAttempt();
  // Disimpan sebagai jam berakhir, supaya tryout baru tidak langsung membuka pembahasan.
  const [reviewing, setReviewing] = useState<number | null>(null);

  if (attempt === undefined) return <Loading />;
  if (!attempt) return <TryoutIntro info={info} />;
  if (attempt.finishedAt === null) return <TryoutSession attempt={attempt} />;
  if (attempt.results && reviewing === attempt.endsAt) {
    return <TryoutReview attempt={attempt} results={attempt.results} onBack={() => setReviewing(null)} />;
  }
  return <TryoutResult attempt={attempt} onReview={() => setReviewing(attempt.endsAt)} />;
}
