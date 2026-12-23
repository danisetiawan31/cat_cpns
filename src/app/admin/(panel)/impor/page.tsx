import { DownloadIcon } from "lucide-react";
import type { Metadata } from "next";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { loadTopicChoices } from "@/lib/questions/context";
import { getTopicInfo, groupByTestType } from "@/lib/topics";
import { CopyButton } from "./copy-button";
import { ImportForm } from "./import-form";

export const metadata: Metadata = { title: "Impor Soal · Latihan CAT" };

const EXAMPLE = `[
  {
    "topic_code": "P01",
    "body": "Pertanyaannya?",
    "options": ["Opsi A", "Opsi B", "Opsi C", "Opsi D", "Opsi E"],
    "answer_key": "A",
    "explanation": "Alasan jawaban benar (boleh dikosongkan)",
    "source_code": "S1",
    "source_detail": "Pasal atau bagian (boleh dikosongkan)"
  }
]`;

export default async function ImportPage() {
  const supabase = await requireAdmin();
  const all = await loadTopicChoices(supabase);
  const topicNames = Object.fromEntries(all.map((topic) => [topic.code, getTopicInfo(topic.code, topic.name).title]));
  // Topik yang belum bisa diisi (TKP) tidak ikut, supaya AI tidak membuatkan soalnya.
  const topics = all.filter((topic) => !topic.closed);

  const topicList = groupByTestType(topics)
    .map((group) => `${group.label}\n${group.topics.map((topic) => `${topic.code} ${topic.name}`).join("\n")}`)
    .join("\n\n");
  const format = `Format JSON:\n${EXAMPLE}\n\nWajib: topic_code, body, options (5 opsi, A sampai E), answer_key.\n\nRumus boleh ditulis dengan LaTeX di body, options, dan explanation: $...$ di dalam kalimat, $$...$$ untuk rumus tersendiri. Di dalam JSON, garis miring terbalik WAJIB digandakan, misalnya "$\\\\frac{3}{4}$", "$\\\\sqrt{144}$", "$2 \\\\times 3$". Rumus sederhana cukup simbol (x², √144, ×, ≤, 3/4). Tanda dolar yang bukan rumus ditulis \\\\$. Jangan memakai markdown atau HTML. Di pembahasan, tulis tiap langkah hitungan di baris sendiri (pakai \\n).\n\nSoal bergambar (topik I08 sampai I10) jangan dibuat bila gambarnya tidak disediakan.\n\nKode topik:\n${topicList}`;

  return (
    <>
      <div>
        <h1 className="text-[28px] font-bold tracking-tight">Impor soal</h1>
        <p className="text-[15px] text-slate-600">Tambahkan banyak soal sekaligus. Yang dilewati dijelaskan alasannya.</p>
      </div>
      <ImportForm topicNames={topicNames}>
        <div className="rounded-[22px] border border-[#f6e0cd] bg-[#fef8f3] px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-48 flex-1">
              <h2 className="text-sm font-bold text-ink-peach">Minta AI membuatkan soal</h2>
              <p className="text-[13px] text-slate-600">Salin format dan daftar topik, lalu tempel ke AI.</p>
            </div>
            <CopyButton text={format} />
            <a href="/contoh-impor.json" download className={buttonVariants({ variant: "outline", className: "rounded-full px-4" })}>
              <DownloadIcon aria-hidden />
              Contoh
            </a>
          </div>
          <details>
            <summary className="flex min-h-11 cursor-pointer items-center text-[13px] font-semibold text-ink-peach md:min-h-8">
              Lihat format
            </summary>
            <div className="flex flex-col gap-3 pt-2 text-sm">
              <p>
                Yang wajib hanya <code>topic_code</code>, <code>body</code>, <code>options</code> (5 opsi, A sampai E), dan{" "}
                <code>answer_key</code>.
              </p>
              <pre className="w-full overflow-x-auto rounded-[14px] bg-card p-3 text-[13px] whitespace-pre-wrap">{format}</pre>
            </div>
          </details>
        </div>
      </ImportForm>
    </>
  );
}
