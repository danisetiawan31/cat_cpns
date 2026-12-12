import type { Metadata } from "next";
import { Suspense } from "react";

import { BrandPage } from "@/app/tryout/brand-page";
import { TopicGrid } from "@/components/home/topic-section";
import { Skeleton } from "@/components/ui/skeleton";
import { getHomeData } from "@/lib/practice/data";
import { splitTopics } from "@/lib/topics";

export const metadata: Metadata = { title: "Latihan · Latihan CAT" };

export default function PracticeTopicsPage() {
  return (
    <BrandPage current="/latihan">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-[28px]">Latihan per topik</h1>
        <p className="mt-1 text-sm text-slate-600">Tanpa timer. Jumlah soal bisa dipilih sendiri.</p>
      </div>
      <Suspense fallback={<TopicsSkeleton />}>
        <Topics />
      </Suspense>
    </BrandPage>
  );
}

async function Topics() {
  const { topics } = await getHomeData();
  const { core, supplementary } = splitTopics(topics);

  return (
    <>
      <h2 className="sr-only">Materi inti</h2>
      <TopicGrid topics={core} />
      {supplementary.length > 0 && (
        <>
          <h2 className="mt-5 text-lg font-bold">Materi tambahan</h2>
          <TopicGrid topics={supplementary} />
        </>
      )}
    </>
  );
}

function TopicsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-2.5 md:gap-3.5 lg:grid-cols-4" role="status" aria-label="Memuat daftar topik">
      {Array.from({ length: 8 }, (_, index) => (
        <Skeleton key={index} className="h-44 rounded-[1.125rem] bg-secondary" />
      ))}
    </div>
  );
}
