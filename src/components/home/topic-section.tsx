import { TopicCard } from "@/components/home/topic-card";
import type { Topic } from "@/lib/practice/types";
import { getTopicInfo, splitTopics } from "@/lib/topics";

export function TopicSection({ topics }: { topics: Topic[] }) {
  const { core, supplementary } = splitTopics(topics);

  return (
    <section id="topik" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 pt-11 md:px-6 md:pt-18">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[1.375rem] font-extrabold tracking-tight md:text-[1.625rem]">Latihan per topik</h2>
        <p className="text-sm text-slate-600">Tanpa timer. Jumlah soal bisa dipilih sendiri.</p>
      </div>
      <TopicGrid topics={core} />
      {supplementary.length > 0 && (
        <>
          <h3 className="mt-10 mb-4 text-lg font-bold">Materi tambahan</h3>
          <TopicGrid topics={supplementary} />
        </>
      )}
    </section>
  );
}

export function TopicGrid({ topics }: { topics: Topic[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 md:gap-3.5 lg:grid-cols-4">
      {topics.map((topic, index) => {
        const info = getTopicInfo(topic.code, topic.name);
        return (
          <li key={topic.code}>
            <TopicCard
              index={index}
              title={info.title}
              description={info.description}
              icon={info.icon}
              count={topic.available}
              href={topic.available > 0 ? `/latihan/${topic.code}` : null}
            />
          </li>
        );
      })}
    </ul>
  );
}
