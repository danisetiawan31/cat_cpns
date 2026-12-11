"use client";

import { useLayoutEffect, useRef, useState, useTransition, type ChangeEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ImportResult } from "@/lib/questions/import";
import { isTooLarge, TOO_LARGE_MESSAGE } from "@/lib/questions/size";
import { previewImport, saveImport } from "./actions";

// children: bantuan format file, tampil di bawah kolom isian.
export function ImportForm({ children }: { children?: ReactNode }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Next.js mempertahankan isian saat pindah halaman. Setelah tersimpan,
  // halaman ini dikosongkan supaya siap untuk file berikutnya.
  const saved = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!saved.current) return;
      saved.current = false;
      setText("");
      setResult(null);
      setError(null);
    },
    [],
  );

  const ready = result?.rows.filter((row) => row.question).length ?? 0;
  const skipped = (result?.rows.length ?? 0) - ready;

  function change(value: string) {
    setText(value);
    setResult(null);
    setError(null);
  }

  function check(value: string) {
    if (isTooLarge(value)) {
      setError(TOO_LARGE_MESSAGE);
      return;
    }
    startTransition(async () => {
      const preview = await previewImport(value);
      setResult(preview);
      setError(preview.error);
    });
  }

  function save() {
    startTransition(async () => {
      saved.current = true;
      // Bila berhasil, server langsung mengalihkan ke daftar draf.
      const outcome = await saveImport(text);
      if (outcome?.error) {
        saved.current = false;
        setError(outcome.error);
      }
    });
  }

  async function pickFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const value = await file.text();
    // Dikosongkan supaya file yang sama bisa dipilih lagi setelah diperbaiki.
    event.target.value = "";
    change(value);
    check(value);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="file">Pilih file .json</Label>
          <Input id="file" type="file" accept=".json,application/json" onChange={pickFile} disabled={pending} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="json">Atau tempel isinya di sini</Label>
          <Textarea
            id="json"
            value={text}
            onChange={(event) => change(event.target.value)}
            className="max-h-96 min-h-60 font-mono text-sm"
            spellCheck={false}
          />
        </div>
        <Button variant="outline" onClick={() => check(text)} disabled={pending || !text.trim()}>
          {pending ? "Sebentar…" : "Periksa"}
        </Button>

        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}

        {children}
      </div>

      {result && !result.error ? (
        <section className="flex min-w-0 flex-col gap-3 rounded-xl bg-muted p-5" aria-label="Pratinjau">
          <p className="text-lg font-bold">
            {ready} soal siap, {skipped} dilewati
          </p>
          <Button size="lg" onClick={save} disabled={pending || ready === 0}>
            Simpan {ready} soal sebagai draf
          </Button>
          <ul className="flex flex-col gap-2">
            {result.rows.map((row) => (
              <li key={row.number} className="rounded-lg border bg-card px-4 py-3">
                <p>
                  <span className={row.question ? "text-success" : "text-destructive"} aria-hidden="true">
                    {row.question ? "✓" : "✗"}
                  </span>{" "}
                  {row.number}. {row.preview}
                </p>
                {row.reason && <p className="text-sm text-destructive">Dilewati: {row.reason}</p>}
                {row.note && <p className="text-sm text-muted-foreground">{row.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="hidden rounded-xl bg-muted p-5 text-muted-foreground lg:block">
          Hasil pemeriksaan akan tampil di sini.
        </p>
      )}
    </div>
  );
}
