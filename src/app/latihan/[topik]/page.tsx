import type { Metadata } from "next";

import { BrandPage } from "@/app/tryout/brand-page";
import { Notice } from "@/components/notice";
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

  const back = { href: "/latihan", label: "Pilih topik lain" };

  if (!found) return <Notice title="Topik tidak ditemukan" text="Alamatnya mungkin salah ketik." {...back} />;

  const { topic, testType, correctScore } = found;
  const { title } = getTopicInfo(topic.code, topic.name);
  if (topic.available === 0) {
    return <Notice title="Belum ada soal" text={`Topik ${title} belum punya soal. Coba topik lain dulu.`} {...back} />;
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
