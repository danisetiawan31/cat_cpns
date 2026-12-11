import { Suspense } from "react";

import { ClosingCta } from "@/components/home/closing-cta";
import { Hero } from "@/components/home/hero";
import { HomeSkeleton } from "@/components/home/home-skeleton";
import { ModeSection } from "@/components/home/mode-section";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { StatsBar } from "@/components/home/stats-bar";
import { TopicSection } from "@/components/home/topic-section";
import { getHomeData } from "@/lib/practice/data";
import { ResumeBanner } from "./tryout/resume-banner";

export default function Home() {
  return (
    <div className="overflow-x-clip bg-[linear-gradient(to_bottom,#e0e7ff,#f3f7ff_65%,#ffffff)] bg-size-[100%_46rem] bg-no-repeat">
      <SiteHeader />
      <ResumeBanner />
      <main>
        <Hero />
        <Suspense fallback={<HomeSkeleton />}>
          <HomeContent />
        </Suspense>
        <ClosingCta />
      </main>
      <SiteFooter />
    </div>
  );
}

async function HomeContent() {
  const { testType, topics } = await getHomeData();

  return (
    <>
      <StatsBar
        topicCount={topics.filter((topic) => topic.category === "core").length}
        questionCount={testType.questionCount}
        durationMinutes={testType.durationMinutes}
        maxScore={testType.questionCount * testType.correctScore}
      />
      <TopicSection topics={topics} />
      <ModeSection questionCount={testType.questionCount} durationMinutes={testType.durationMinutes} />
    </>
  );
}
