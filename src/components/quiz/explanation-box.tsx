// Tidak menampilkan apa pun bila soal belum punya pembahasan maupun sumber.
export function ExplanationBox({ explanation, source }: { explanation: string | null; source: string | null }) {
  if (!explanation && !source) return null;

  return (
    <section className="border-l-3 border-primary bg-muted px-4 py-3.5 text-sm">
      {explanation && (
        <>
          <h2 className="font-semibold">Pembahasan</h2>
          <p className="mt-1 leading-relaxed whitespace-pre-line text-slate-700">{explanation}</p>
        </>
      )}
      {source && <p className="mt-2 text-xs text-muted-foreground first:mt-0">Sumber: {source}</p>}
    </section>
  );
}
