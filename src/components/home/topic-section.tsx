import { SectionHeading } from "@/components/home/section-heading";
import { TopicCard } from "@/components/home/topic-card";
import type { Topic } from "@/lib/practice/types";
import { getTopicInfo, splitTopics } from "@/lib/topics";

export function TopicSection({ topics }: { topics: Topic[] }) {
  const { core, supplementary } = splitTopics(topics);

  return (
    <section id="topik" className="mx-auto w-full max-w-6xl scroll-mt-4 px-4 py-16 md:px-6">
      <SectionHeading eyebrow="Materi latihan" title="Pilih topik yang ingin kamu kuasai" />
      <TopicGrid topics={core} />
      {supplementary.length > 0 && (
        <>
          <h3 className="mt-12 mb-5 text-center text-lg font-bold">Materi tambahan</h3>
          <TopicGrid topics={supplementary} />
        </>
      )}
    </section>
  );
}

function TopicGrid({ topics }: { topics: Topic[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {topics.map((topic, index) => {
        const info = getTopicInfo(topic.code, topic.name);
        return (
          <li key={topic.code}>
            <TopicCard
              code={topic.code}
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
