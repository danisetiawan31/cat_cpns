import { cn } from "cn";
import { CheckIcon, ClockIcon } from "lucide-react";
import { Suspense } from "react";

import { floatShadow } from "@/components/card";
import { SampleQuiz } from "@/components/home/sample-quiz";
import { WeakTopicCard } from "@/components/home/weak-topic-card";
import { MAIN_TEST_TYPE } from "@/lib/config";
import { getHomeData } from "@/lib/practice/data";

// Kartu kecil naik ke tempatnya sekali saat halaman dibuka, lalu diam.
const enter =
  "animate-in fade-in slide-in-from-bottom-6 duration-1000 ease-out fill-mode-both motion-reduce:animate-none";

/** Tumpukan kartu di kanan pembuka: satu soal contoh, dengan tiga keterangan yang mengambang di sekitarnya. */
export function HeroCards() {
  return (
    <div className="relative mx-auto w-full max-w-135 pt-11">
      <div className="relative sm:ml-10 sm:w-112">
        {/* Dua lembar di belakang: kesan tumpukan soal berikutnya. */}
        <div
          className="absolute inset-0 translate-x-2 -translate-y-3 rotate-2 rounded-3xl bg-indigo-100 sm:translate-x-11 sm:-translate-y-4.5 sm:rotate-5"
          aria-hidden
        />
        <div
          className="absolute inset-0 translate-x-1 -translate-y-1.5 rotate-1 rounded-3xl border border-slate-200 bg-white shadow-[0_20px_40px_-28px_rgb(15_23_42/0.35)] sm:translate-x-5.5 sm:-translate-y-2.5 sm:rotate-[2.5deg]"
          aria-hidden
        />
        <SampleQuiz />
      </div>
      <Suspense>
        <TimerBadge />
      </Suspense>
      {/* Hanya menimpa jarak bawah kartu soal, jadi penjelasan yang muncul tidak tertutup. */}
      <div className="relative -mt-5 flex flex-wrap items-start justify-between gap-3">
        <div className={cn("w-full sm:w-63", enter)}>
          <WeakTopicCard />
        </div>
        <Suspense>
          <PointsBadge />
        </Suspense>
      </div>
    </div>
  );
}

async function TimerBadge() {
  const { testType } = await getHomeData(MAIN_TEST_TYPE);

  return (
    <p className={cn("absolute top-1.5 right-0 flex rotate-3 items-center gap-2.5 rounded-2xl bg-[#111a3a] px-3.5 py-2.5 text-white", floatShadow, enter)}>
      <ClockIcon className="size-5.5 text-warm" aria-hidden />
      <span>
        <span className="block text-[15px] leading-tight font-extrabold">{testType.durationMinutes} menit</span>
        <span className="block text-[11px] text-indigo-200">tryout lengkap</span>
      </span>
    </p>
  );
}

async function PointsBadge() {
  const { testType } = await getHomeData(MAIN_TEST_TYPE);

  return (
    <p className={cn("flex rotate-2 items-center gap-2.5 rounded-[1.125rem] border border-slate-200 bg-white px-3.5 py-2.5 sm:mt-7.5 sm:mr-2", floatShadow, enter)}>
      <span className="flex size-8.5 items-center justify-center rounded-[0.625rem] bg-success text-white" aria-hidden>
        <CheckIcon className="size-4.5" />
      </span>
      <span>
        <span className="block text-sm leading-tight font-extrabold">+{testType.correctScore} per benar</span>
        <span className="block text-[11px] text-slate-600">salah tidak mengurangi</span>
      </span>
    </p>
  );
}
