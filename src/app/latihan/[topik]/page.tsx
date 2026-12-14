import type { Metadata } from "next";
import Link from "next/link";

import { BrandPage } from "@/app/tryout/brand-page";
import { buttonVariants } from "@/components/ui/button";
import { getHomeData, getPracticeQuestions, getPracticeTopic } from "@/lib/practice/data";
import { parseCount } from "@/lib/practice/select";
import { getTopicInfo } from "@/lib/topics";
import { CountPicker } from "./count-picker";
import { PageTitle } from "./page-title";
import { PracticeSession } from "./practice-session";
import { TopicSwitcher } from "./topic-switcher";

export const metadata: Metadata = { title: "Latihan · Latihan CAT" };

export default async function PracticePage({ params, searchParams }: PageProps<"/latihan/[topik]">) {
  const { topik } = await params;
  const { jumlah } = await searchParams;
  const found = await getPracticeTopic(topik);

  if (!found) return <Notice title="Topik tidak ditemukan" text="Alamatnya mungkin salah ketik." />;

  const { topic, testType, correctScore } = found;
  const { title } = getTopicInfo(topic.code, topic.name);
  if (topic.available === 0) {
    return <Notice title="Belum ada soal" text={`Topik ${title} belum punya soal. Coba topik lain dulu.`} />;
  }

  const count = parseCount(typeof jumlah === "string" ? jumlah : undefined, topic.available);
  if (count === null) {
    const { topics } = await getHomeData(testType);
    return (
      <BrandPage current="/latihan">
        <PageTitle code={topic.code} heading={title} note="Latihan per topik" />
        <CountPicker code={topic.code} available={topic.available} correctScore={correctScore} />
        <TopicSwitcher topics={topics} current={topic.code} />
      </BrandPage>
    );
  }

  const questions = await getPracticeQuestions(topic.code, count);

  return (
    <PracticeSession
      // Next menyimpan state halaman saat berpindah; tiap kiriman soal dari server memulai sesi baru.
      key={crypto.randomUUID()}
      code={topic.code}
      title={title}
      questions={questions}
      correctScore={correctScore}
    />
  );
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-muted-foreground">{text}</p>
      <Link href="/latihan" className={buttonVariants({ className: "mt-3" })}>
        Pilih topik lain
      </Link>
    </main>
  );
}
