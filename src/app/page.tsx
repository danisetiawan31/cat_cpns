import { Suspense } from "react";

import { Hero } from "@/components/home/hero";
import { HomeSkeleton } from "@/components/home/home-skeleton";
import { ModeSection } from "@/components/home/mode-section";
import { NotesSection } from "@/components/home/notes-section";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { TopicSection } from "@/components/home/topic-section";
import { TryoutPreview } from "@/components/home/tryout-preview";
import { MAIN_TEST_TYPE } from "@/lib/config";
import { getHomeData } from "@/lib/practice/data";
import { ResumeBanner } from "./tryout/resume-banner";

export default function Home() {
  return (
    <div className="overflow-x-clip bg-muted">
      <SiteHeader />
      <main>
        <Hero notice={<ResumeBanner />} />
        <Suspense fallback={<HomeSkeleton />}>
          <HomeContent />
        </Suspense>
        <NotesSection />
      </main>
      <SiteFooter />
    </div>
  );
}

async function HomeContent() {
  const { testType, topics } = await getHomeData(MAIN_TEST_TYPE);

  return (
    <>
      <TryoutPreview testType={testType} topics={topics} />
      <TopicSection topics={topics} />
      <ModeSection testType={testType} topics={topics} />
    </>
  );
}
