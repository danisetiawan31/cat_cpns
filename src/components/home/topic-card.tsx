import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { topicToneIndex } from "@/lib/topics";

// Warna per topik: dipakai penuh bila topik sudah punya soal, hanya di ikon bila belum.
const tones = [
  { solid: "bg-blue-600 text-white", soft: "bg-blue-50 text-blue-600", card: "border-blue-200 bg-blue-50" },
  { solid: "bg-violet-600 text-white", soft: "bg-violet-50 text-violet-600", card: "border-violet-200 bg-violet-50" },
  { solid: "bg-cyan-700 text-white", soft: "bg-cyan-50 text-cyan-700", card: "border-cyan-200 bg-cyan-50" },
  { solid: "bg-amber-700 text-white", soft: "bg-orange-50 text-amber-700", card: "border-orange-200 bg-orange-50" },
  { solid: "bg-indigo-600 text-white", soft: "bg-indigo-50 text-indigo-600", card: "border-indigo-200 bg-indigo-50" },
  { solid: "bg-green-700 text-white", soft: "bg-green-50 text-green-700", card: "border-green-200 bg-green-50" },
  { solid: "bg-pink-700 text-white", soft: "bg-pink-50 text-pink-700", card: "border-pink-200 bg-pink-50" },
  { solid: "bg-teal-700 text-white", soft: "bg-teal-50 text-teal-700", card: "border-teal-200 bg-teal-50" },
  { solid: "bg-yellow-700 text-white", soft: "bg-yellow-50 text-yellow-700", card: "border-yellow-200 bg-yellow-50" },
  { solid: "bg-blue-700 text-white", soft: "bg-blue-50 text-blue-700", card: "border-blue-200 bg-blue-50" },
  { solid: "bg-purple-600 text-white", soft: "bg-purple-50 text-purple-600", card: "border-purple-200 bg-purple-50" },
  { solid: "bg-sky-700 text-white", soft: "bg-sky-50 text-sky-700", card: "border-sky-200 bg-sky-50" },
];

/** Warna topik menurut kodenya: topik SKB sama dengan urutan kartu di beranda, topik SKD menurut subtesnya. */
export function topicTone(code: string) {
  return tones[topicToneIndex(code) % tones.length];
}

type Props = {
  title: string;
  description: string;
  icon: LucideIcon;
  /** Urutan kartu; warnanya mengikuti urutan ini. */
  index: number;
  /** null berarti topik belum punya soal. */
  href: string | null;
  /** Jumlah soal yang tersedia. */
  count: number;
};

const frame =
  "flex h-full flex-col items-start gap-2.5 rounded-3xl border px-3 py-4 shadow-[0_24px_48px_-34px_rgb(15_23_42/0.4)] md:px-4";

export function TopicCard({ title, description, icon: Icon, index, href, count }: Props) {
  const tone = tones[index % tones.length];
  const content = (
    <>
      <span className={cn("flex size-9 items-center justify-center rounded-xl", href ? tone.solid : tone.soft)}>
        <Icon className="size-5" aria-hidden />
      </span>
      <h3 className="text-[15px] leading-snug font-bold">{title}</h3>
      <p className="text-[13px] leading-snug text-slate-600">{description}</p>
      <p className={cn("mt-auto rounded-full px-2.5 py-1 text-xs font-bold", href ? tone.solid : "bg-secondary text-slate-600")}>
        {href ? `${count} soal` : "Segera"}
      </p>
    </>
  );

  if (!href) return <div className={cn(frame, "border-slate-200 bg-card")}>{content}</div>;

  return (
    <Link
      href={href}
      className={cn(
        frame,
        tone.card,
        "transition outline-none hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-18px_rgb(15_23_42/0.35)] focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transform-none",
      )}
    >
      {content}
    </Link>
  );
}
