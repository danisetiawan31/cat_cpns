import { cn } from "cn";

import { MathText } from "@/components/math-text";
import { parseExplanation } from "@/lib/quiz/explanation";

/** Isi pembahasan: langkah dalam paragraf pendek, kalimat jawaban, lalu catatan. Tanpa label dan ikon. */
export function ExplanationText({ text, compact = false }: { text: string; compact?: boolean }) {
  const { paragraphs, answer, notes } = parseExplanation(text);

  return (
    <div className={cn("max-w-prose space-y-3 text-slate-700", compact ? "text-[13px] leading-6" : "text-[15px] leading-7")}>
      {paragraphs.map((paragraph, i) => (
        <p key={i} className="break-words">
          <MathText text={paragraph} />
        </p>
      ))}
      {answer && <p className="font-bold text-foreground">Jadi jawabannya {answer}.</p>}
      {notes.map((note, i) => (
        <p key={i} className="break-words">
          {note.lead} <MathText text={note.text} />
        </p>
      ))}
    </div>
  );
}

// Tidak menampilkan apa pun bila soal belum punya pembahasan maupun sumber.
export function ExplanationBox({ explanation, source }: { explanation: string | null; source: string | null }) {
  if (!explanation && !source) return null;

  return (
    <section aria-labelledby="pembahasan" className="mt-1 rounded-2xl border bg-muted px-5 py-5 sm:px-6">
      {explanation && (
        <>
          <h2 id="pembahasan" className="mb-2.5 text-[15px] font-bold">
            Pembahasan
          </h2>
          <ExplanationText text={explanation} />
        </>
      )}
      {source && <p className="mt-3 text-xs text-muted-foreground first:mt-0">Sumber: {source}</p>}
    </section>
  );
}
