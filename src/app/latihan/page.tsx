import { BookOpenIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { BrandPage } from "@/app/tryout/brand-page";
import { PageHeading } from "@/components/page-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { MAIN_TEST_TYPE, TEST_TYPES } from "@/lib/config";
import { getHomeData } from "@/lib/practice/data";
import { SUBJECT } from "@/lib/site";
import { splitTopics } from "@/lib/topics";
import { PracticeGrid } from "./practice-card";
import { SkdTopics } from "./skd-topics";

export const metadata: Metadata = { title: "Latihan · Latihan CAT" };

const [exam, position] = SUBJECT.split(" · ");

export default function PracticeTopicsPage() {
  return (
    <BrandPage current="/latihan">
      <PageHeading
        icon={BookOpenIcon}
        title="Latihan per topik"
        note="Tanpa timer. Jumlah soal bisa dipilih sendiri."
        aside={
          <Suspense fallback={null}>
            <Summary />
          </Suspense>
        }
      />
      <Suspense fallback={<TopicsSkeleton />}>
        <SkdTopics />
      </Suspense>
      <section aria-labelledby="latihan-skb" className="flex flex-col gap-3">
        <h2 id="latihan-skb" className="text-lg font-bold">
          {exam} {position}
        </h2>
        <Suspense fallback={<TopicsSkeleton />}>
          <Topics />
        </Suspense>
      </section>
    </BrandPage>
  );
}

async function Summary() {
  // Jumlah soal dan topik dihitung dari semua jenis tes yang punya topik.
  const topics = (await Promise.all(TEST_TYPES.map(({ code }) => getHomeData(code)))).flatMap((home) => home.topics);
  const questions = topics.reduce((sum, topic) => sum + topic.available, 0);
  const filled = topics.filter((topic) => topic.available > 0).length;
  const chip = "rounded-full px-3 py-1 text-xs font-bold";

  return (
    <p className="flex flex-wrap gap-2">
      <span className={`${chip} bg-green-100 text-green-800`}>{questions} soal siap dikerjakan</span>
      <span className={`${chip} bg-indigo-50 text-indigo-800`}>
        {filled} dari {topics.length} topik terisi
      </span>
    </p>
  );
}

async function Topics() {
  const { topics } = await getHomeData(MAIN_TEST_TYPE);
  const { core, supplementary } = splitTopics(topics);

  return (
    <>
      <PracticeGrid topics={core} />
      {supplementary.length > 0 && (
        <>
          <h3 className="mt-2 text-lg font-bold">Materi tambahan</h3>
          <PracticeGrid topics={supplementary} />
        </>
      )}
    </>
  );
}

function TopicsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-2.5 md:gap-3.5 lg:grid-cols-3" role="status" aria-label="Memuat daftar topik">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-48 rounded-3xl bg-secondary" />
      ))}
    </div>
  );
}
