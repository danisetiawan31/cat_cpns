import { cn } from "cn";
import { ShuffleIcon } from "lucide-react";
import Link from "next/link";

import { skdColors } from "@/components/skd-sections";
import { getHomeData, getTestOutline } from "@/lib/practice/data";
import { groupBySection } from "@/lib/topics";
import { PracticeGrid } from "./practice-card";

/** Topik SKD per subtes. Subtes yang dinilai per opsi (TKP) belum bisa dilatih, jadi diberi tanda "Segera". */
export async function SkdTopics() {
  const [outline, { topics }] = await Promise.all([getTestOutline("skd"), getHomeData("skd")]);
  const groups = groupBySection(topics, outline.sections);
  const soon = outline.sections.filter((section) => section.scoring === "points").map((section) => section.code);

  return (
    <section aria-labelledby="latihan-skd" className="flex flex-col gap-4.5">
      <div>
        <h2 id="latihan-skd" className="text-lg font-bold">
          SKD, Seleksi Kompetensi Dasar
        </h2>
        <p className="text-[13px] text-slate-600">
          Ujian sungguhan {outline.questionCount} soal dalam {outline.durationMinutes} menit.
          {soon.length > 0 && ` Latihan ${soon.join(", ")} menyusul.`}
        </p>
      </div>
      {groups.map(({ section, topics: items }) => {
        const color = skdColors[section.code];
        const notYet = section.scoring === "points";
        const available = items.reduce((sum, topic) => sum + topic.available, 0);

        return (
          <div key={section.code} role="group" aria-labelledby={`latihan-${section.code}`} className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={cn("size-2.5 rounded-[3px]", color.onLight)} aria-hidden />
              <h3 id={`latihan-${section.code}`} className={cn("text-[15px] font-extrabold", color.text)}>
                {section.code}
              </h3>
              <span className="text-sm text-slate-700">{section.name}</span>
              <span className="flex-1" />
              {notYet && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">Segera</span>}
              <span className="text-[13px] text-slate-600">{section.questionCount} soal di ujian</span>
              {!notYet && <PracticeAll code={section.code} available={available} onLight={color.onLight} />}
            </div>
            <PracticeGrid topics={items} size="compact" soon={notYet} />
          </div>
        );
      })}
    </section>
  );
}

/** Latihan seluruh subtes: soal dicampur dari semua topiknya. Mati selama subtes belum punya soal. */
function PracticeAll({ code, available, onLight }: { code: string; available: number; onLight: string }) {
  const look = "inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-bold";
  const icon = <ShuffleIcon className="size-4" aria-hidden />;

  if (available === 0) {
    return (
      <span className={cn(look, "bg-secondary text-slate-600")}>
        {icon}
        Latih semua {code}
        <span className="font-semibold">Belum ada soal</span>
      </span>
    );
  }

  return (
    <Link
      href={`/latihan/${code}`}
      className={cn(look, "text-white outline-none transition hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transform-none", onLight)}
    >
      {icon}
      Latih semua {code}
      <span className="font-semibold opacity-85">{available} soal</span>
    </Link>
  );
}
