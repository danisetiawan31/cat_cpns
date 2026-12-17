"use client";

import { useEffect, useState } from "react";

import type { TestTypeCode } from "@/lib/config";
import type { ReviewFilter } from "@/lib/tryout/attempt";
import { RESULT_HASH, REVIEW_HASH, tryoutScreen } from "@/lib/tryout/screen";
import { useAttempt } from "./attempt-store";
import Loading from "./loading";
import { TryoutIntro, type TryoutInfo } from "./tryout-intro";
import { TryoutResult } from "./tryout-result";
import { TryoutReview } from "./tryout-review";
import { TryoutSession } from "./tryout-session";
import { backToResult, showHash, useHash } from "./use-hash";

// Menentukan layar dari tryout yang tersimpan dan alamat yang sedang dibuka.
export function TryoutApp({ testType, info }: { testType: TestTypeCode; info: TryoutInfo }) {
  const attempt = useAttempt(testType);
  const hash = useHash();
  const [review, setReview] = useState<{ filter: ReviewFilter; index?: number }>({ filter: "all" });
  const screen = attempt === undefined ? null : tryoutScreen(attempt, hash);

  // Tryout yang baru selesai dicatat di alamat, supaya hasilnya tetap terbuka setelah dinilai.
  // Hanya selama belum dinilai: halaman yang disimpan Next.js tidak boleh memaksa balik ke hasil lama.
  const ungraded = Boolean(attempt && attempt.finishedAt !== null && !attempt.results);
  useEffect(() => {
    if (ungraded && window.location.hash !== RESULT_HASH) showHash(RESULT_HASH, "replace");
  }, [ungraded]);

  if (attempt === undefined) return <Loading />;
  if (!attempt || screen === "intro") return <TryoutIntro testType={testType} info={info} last={attempt} />;
  if (screen === "session") return <TryoutSession testType={testType} attempt={attempt} />;
  if (screen === "review" && attempt.results) {
    return (
      <TryoutReview
        attempt={attempt}
        results={attempt.results}
        initialFilter={review.filter}
        initialIndex={review.index}
        onBack={backToResult}
      />
    );
  }
  return (
    <TryoutResult
      testType={testType}
      attempt={attempt}
      onReview={(filter, index) => {
        setReview({ filter, index });
        showHash(REVIEW_HASH);
      }}
    />
  );
}
