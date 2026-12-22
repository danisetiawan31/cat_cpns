"use client";

import { useLayoutEffect, useRef, useState, useTransition, type ChangeEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { checkImageFile, imageStorageName } from "@/lib/questions/image-file";
import { attachImageUrls, type ImportResult } from "@/lib/questions/import";
import { isTooLarge, TOO_LARGE_MESSAGE } from "@/lib/questions/size";
import { uploadImage } from "../soal/upload-image";
import { previewImport, saveImport } from "./actions";

// children: bantuan format file, tampil di bawah kolom isian.
export function ImportForm({ children }: { children?: ReactNode }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Gambar yang dipilih menurut namanya; diunggah hanya bila dipakai soal yang lolos, saat disimpan.
  const [images, setImages] = useState<Map<string, File>>(new Map());
  const [progress, setProgress] = useState<string | null>(null);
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
      setImages(new Map());
    },
    [],
  );

  const ready = result?.rows.filter((row) => row.question).length ?? 0;
  const skipped = (result?.rows.length ?? 0) - ready;
  // Nama gambar yang dipakai soal yang lolos, tanpa kembar.
  const usedImages = [...new Set(result?.rows.flatMap((row) => (row.question ? row.images : [])))];
  const unusedImages = images.size - usedImages.filter((name) => images.has(name)).length;

  function change(value: string) {
    setText(value);
    setResult(null);
    setError(null);
  }

  function check(value: string, files: Map<string, File> = images) {
    if (isTooLarge(value)) {
      setError(TOO_LARGE_MESSAGE);
      return;
    }
    startTransition(async () => {
      const stored = await Promise.all(
        [...files].map(async ([name, file]): Promise<[string, string]> => [name, await imageStorageName(file)]),
      );
      const preview = await previewImport(value, stored);
      setResult(preview);
      setError(preview.error);
    });
  }

  function save() {
    startTransition(async () => {
      // Gambar diunggah lebih dulu; satu yang gagal membatalkan penyimpanan seluruh soal.
      const urls = new Map<string, string>();
      for (const [index, name] of usedImages.entries()) {
        setProgress(`Mengunggah gambar ${index + 1} dari ${usedImages.length}…`);
        try {
          urls.set(name, await uploadImage(images.get(name)!));
        } catch (caught) {
          setProgress(null);
          setError(`${name}: ${caught instanceof Error ? caught.message : "gagal diunggah"}. Tidak ada soal yang disimpan.`);
          return;
        }
      }
      setProgress(null);

      saved.current = true;
      // Bila berhasil, server langsung mengalihkan ke daftar draf.
      const outcome = await saveImport(attachImageUrls(text, urls));
      if (outcome?.error) {
        saved.current = false;
        setError(outcome.error);
      }
    });
  }

  function pickImages(event: ChangeEvent<HTMLInputElement>) {
    const chosen = [...(event.target.files ?? [])];
    event.target.value = "";
    if (chosen.length === 0) return;

    const files = new Map<string, File>();
    const rejected: string[] = [];
    for (const file of chosen) {
      const problem = checkImageFile(file);
      if (problem) rejected.push(`${file.name}: ${problem}`);
      else files.set(file.name, file);
    }
    setImages(files);
    setResult(null);
    setError(rejected.length ? rejected.join(" ") : null);
    if (text.trim() && !rejected.length) check(text, files);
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
          <Label htmlFor="images">Gambar soal (boleh kosong; pilih semua sekaligus)</Label>
          <Input
            id="images"
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={pickImages}
            disabled={pending}
          />
          {images.size > 0 && <p className="text-sm text-muted-foreground">{images.size} gambar dipilih.</p>}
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
          {usedImages.length > 0 && <p className="text-sm text-muted-foreground">{usedImages.length} gambar akan diunggah.</p>}
          {unusedImages > 0 && (
            <p className="text-sm text-muted-foreground">{unusedImages} gambar yang dipilih tidak dipakai soal mana pun.</p>
          )}
          <Button size="lg" onClick={save} disabled={pending || ready === 0}>
            {progress ?? `Simpan ${ready} soal sebagai draf`}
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
                {row.question && row.images.length > 0 && (
                  <p className="text-sm text-muted-foreground">{row.images.length} gambar</p>
                )}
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
