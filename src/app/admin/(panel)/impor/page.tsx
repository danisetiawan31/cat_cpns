import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { loadTopicChoices } from "@/lib/questions/context";
import { groupByTestType } from "@/lib/topics";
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
  // Topik yang belum bisa diisi (TKP) tidak ikut, supaya AI tidak membuatkan soalnya.
  const topics = (await loadTopicChoices(supabase)).filter((topic) => !topic.closed);

  const topicList = groupByTestType(topics)
    .map((group) => `${group.label}\n${group.topics.map((topic) => `${topic.code} ${topic.name}`).join("\n")}`)
    .join("\n\n");
  const format = `Format JSON:\n${EXAMPLE}\n\nWajib: topic_code, body, options (5 opsi, A sampai E), answer_key.\n\nSoal bergambar (topik I08 sampai I10) jangan dibuat bila gambarnya tidak disediakan.\n\nKode topik:\n${topicList}`;

  return (
    <>
      <h1 className="text-2xl font-bold">Impor soal</h1>
      <ImportForm>
        <details className="rounded-xl border bg-card px-4 py-1">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Format file</summary>
          <div className="flex flex-col items-start gap-3 pt-2 pb-3">
            <p>
              Yang wajib hanya <code>topic_code</code>, <code>body</code>, <code>options</code> (5 opsi, A sampai E), dan{" "}
              <code>answer_key</code>. Salin teks di bawah ke AI bila ingin dibuatkan soal.
            </p>
            <CopyButton text={format} />
            <a href="/contoh-impor.json" download className="text-primary underline">
              Unduh file contoh
            </a>
            <pre className="w-full overflow-x-auto rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap">{format}</pre>
          </div>
        </details>
      </ImportForm>
    </>
  );
}
