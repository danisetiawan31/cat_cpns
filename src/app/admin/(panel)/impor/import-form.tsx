"use client";

import { cn } from "cn";
import { CheckIcon, FileJsonIcon, ImagesIcon, XIcon } from "lucide-react";
import { useCallback, useLayoutEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { adminCard } from "@/components/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { checkImageFile, imageStorageName } from "@/lib/questions/image-file";
import { attachImageUrls, type ImportResult, type ImportRow } from "@/lib/questions/import";
import { isTooLarge, TOO_LARGE_MESSAGE } from "@/lib/questions/size";
import { uploadImage } from "../soal/upload-image";
import { ConfirmButton } from "../confirm-button";
import { previewImport, saveImport } from "./actions";
import { FileDrop } from "./file-drop";

const SHOWN_THUMBS = 7;

type Props = {
  /** Kode topik → nama yang tampil di pratinjau. */
  topicNames: Record<string, string>;
  /** Bantuan format file, tampil di bawah kedua kotak file. */
  children?: ReactNode;
};

export function ImportForm({ topicNames, children }: Props) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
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
      setFile(null);
      setResult(null);
      setError(null);
      setImages(new Map());
    },
    [],
  );

  const shown = result && !result.error ? result : null;
  const ready = shown?.rows.filter((row) => row.question).length ?? 0;
  const skipped = (shown?.rows.length ?? 0) - ready;
  // Nama gambar yang dipakai soal yang lolos, tanpa kembar.
  const usedImages = [...new Set(shown?.rows.flatMap((row) => (row.question ? row.images : [])))];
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
        [...files].map(async ([name, image]): Promise<[string, string]> => [name, await imageStorageName(image)]),
      );
      const preview = await previewImport(value, stored);
      setResult(preview);
      setError(preview.error);
    });
  }

  function save(verify: boolean) {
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
      // Bila berhasil, server langsung mengalihkan ke bank soal.
      const outcome = await saveImport(attachImageUrls(text, urls), verify);
      if (outcome?.error) {
        saved.current = false;
        setError(outcome.error);
      }
    });
  }

  function pickImages(chosen: File[]) {
    const files = new Map<string, File>();
    const rejected: string[] = [];
    for (const image of chosen) {
      const problem = checkImageFile(image);
      if (problem) rejected.push(`${image.name}: ${problem}`);
      else files.set(image.name, image);
    }
    setError(rejected.length ? rejected.join(" ") : null);
    // Semuanya ditolak: pilihan sebelumnya dibiarkan.
    if (files.size === 0) return;
    setImages(files);
    setResult(null);
    if (text.trim() && !rejected.length) check(text, files);
  }

  async function pickFile([chosen]: File[]) {
    if (!chosen.name.toLowerCase().endsWith(".json")) {
      setError("Pilih file .json.");
      return;
    }
    const value = await chosen.text();
    setFile({ name: chosen.name, size: chosen.size });
    change(value);
    check(value);
  }

  return (
    <div className="flex flex-col gap-4.5">
      {error && (
        <p role="alert" className="rounded-[18px] bg-tint-rose px-4 py-3.5 text-sm font-semibold text-ink-rose">
          {error}
        </p>
      )}

      <div className="grid gap-4.5 lg:grid-cols-2 lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <Step number={1} title="File soal" note=".json">
            <FileDrop
              id="file"
              label="Pilih file soal .json"
              title={file?.name ?? "Tarik file .json ke sini"}
              hint={file ? `${Math.max(1, Math.round(file.size / 1024))} KB, sudah dibaca. Tarik file lain untuk mengganti.` : "Atau pilih dari komputer."}
              action={file ? "Ganti file" : "Pilih file"}
              icon={FileJsonIcon}
              accept=".json,application/json"
              disabled={pending}
              tone="blue"
              onFiles={(files) => void pickFile(files)}
            />
            <details>
              <summary className="flex min-h-11 cursor-pointer items-center text-[13px] font-semibold text-blue-700 md:min-h-8">
                Atau tempel isi JSON
              </summary>
              <div className="flex flex-col gap-2.5 pt-2">
                <Textarea
                  aria-label="Isi JSON"
                  value={text}
                  onChange={(event) => {
                    setFile(null);
                    change(event.target.value);
                  }}
                  className="max-h-96 min-h-40 rounded-[14px] font-mono text-sm"
                  spellCheck={false}
                />
                <Button variant="outline" onClick={() => check(text)} disabled={pending || !text.trim()} className="self-start rounded-full px-5">
                  Periksa
                </Button>
              </div>
            </details>
          </Step>

          <Step number={2} title="Gambar soal" note="boleh dilewati">
            <FileDrop
              id="images"
              label="Pilih gambar soal"
              title={images.size > 0 ? `${images.size} gambar dipilih` : "Tarik gambar ke sini"}
              hint="PNG, JPG, WebP, atau SVG. Pilih semua sekaligus."
              action={images.size > 0 ? "Ganti gambar" : "Pilih gambar"}
              icon={ImagesIcon}
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              multiple
              disabled={pending}
              tone="lavender"
              onFiles={pickImages}
            />
            {images.size > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {[...images.values()].slice(0, SHOWN_THUMBS).map((image) => (
                  <Thumb key={image.name} file={image} />
                ))}
                {images.size > SHOWN_THUMBS && <span className="text-[13px] font-semibold text-slate-600">+{images.size - SHOWN_THUMBS}</span>}
              </div>
            )}
          </Step>

          {children}
        </div>

        <section className={cn(adminCard, "min-w-0 flex-col gap-3.5 p-5", shown || pending ? "flex" : "hidden lg:flex")} aria-label="Pratinjau">
          <StepTitle number={3} title="Periksa dan simpan" />
          {!shown ? (
            <p className="text-sm text-slate-600">{pending ? "Memeriksa…" : "Hasil pemeriksaan akan tampil di sini."}</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Count value={ready} label="soal siap" className="bg-tint-mint text-ink-mint" />
                <Count value={skipped} label="dilewati" className="bg-tint-peach text-ink-peach" />
              </div>
              <Button size="lg" onClick={() => save(false)} disabled={pending || ready === 0} className="rounded-full">
                <CheckIcon aria-hidden />
                {progress ?? (pending ? "Sebentar…" : `Simpan ${ready} soal sebagai draf`)}
              </Button>
              <ConfirmButton
                trigger={`Simpan dan verifikasi ${ready} soal`}
                triggerVariant="outline"
                triggerSize="lg"
                triggerClassName="rounded-full"
                disabled={pending || ready === 0}
                title={`Simpan dan verifikasi ${ready} soal?`}
                description={`${ready} soal dari impor ini akan langsung terlihat oleh peserta. Draf lain tidak ikut terverifikasi.`}
                confirmLabel="Simpan dan verifikasi"
                confirmVariant="default"
                onConfirm={() => save(true)}
              />
              <p className="text-center text-[13px] text-slate-600">Peserta belum melihat draf sampai kamu verifikasi.</p>
              {usedImages.length > 0 && <p className="text-[13px] text-slate-600">{usedImages.length} gambar akan diunggah.</p>}
              {unusedImages > 0 && (
                <p className="text-[13px] text-slate-600">{unusedImages} gambar yang dipilih tidak dipakai soal mana pun.</p>
              )}
              <ul className="flex flex-col gap-2">
                {/* Yang dilewati lebih dulu; nomornya tetap urutan di file. */}
                {[...shown.rows]
                  .sort((a, b) => Number(Boolean(a.question)) - Number(Boolean(b.question)))
                  .map((row) => (
                    <Row key={row.number} row={row} topicNames={topicNames} />
                  ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function StepTitle({ number, title, note }: { number: number; title: string; note?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-tint-blue text-sm font-bold text-blue-700" aria-hidden>
        {number}
      </span>
      <h2 className="text-base font-bold">{title}</h2>
      {note && <span className="text-[13px] text-slate-600">{note}</span>}
    </div>
  );
}

function Step({ children, ...title }: { number: number; title: string; note: string; children: ReactNode }) {
  return (
    <div className={cn(adminCard, "flex flex-col gap-3.5 p-5")}>
      <StepTitle {...title} />
      {children}
    </div>
  );
}

function Count({ value, label, className }: { value: number; label: string; className: string }) {
  return (
    <p className={cn("rounded-2xl px-4 py-3.5", className)}>
      <span className="block text-[28px] leading-tight font-bold">{value}</span>
      <span className="block text-[13px] text-slate-600">{label}</span>
    </p>
  );
}

function Row({ row, topicNames }: { row: ImportRow; topicNames: Record<string, string> }) {
  const code = row.question?.topic_code;

  return (
    <li className={cn("flex gap-3 rounded-[14px] border px-3 py-2.5", code ? "border-line bg-card" : "border-[#f6d3b7] bg-[#fef5ee]")}>
      <span
        className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", code ? "bg-tint-mint text-ink-mint" : "bg-tint-peach text-ink-peach")}
        aria-hidden
      >
        {code ? <CheckIcon className="size-3.5 stroke-3" /> : <XIcon className="size-3.5 stroke-3" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm break-words">
          {row.number}. {row.preview}
        </p>
        {row.reason && <p className="text-xs font-semibold text-ink-peach">Dilewati: {row.reason}</p>}
        {code && (
          <p className="text-xs font-semibold text-slate-600">
            {code} {topicNames[code]}
            {row.images.length > 0 && `, ${row.images.length} gambar`}
          </p>
        )}
        {row.note && <p className="text-xs text-slate-600">{row.note}</p>}
      </div>
    </li>
  );
}

/** Pratinjau kecil dari file di komputer; alamat sementaranya dilepas saat tidak tampil. */
function Thumb({ file }: { file: File }) {
  const attach = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const url = URL.createObjectURL(file);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );

  // eslint-disable-next-line @next/next/no-img-element -- file lokal, bukan gambar dari server
  return <img ref={attach} alt="" title={file.name} className="size-11 rounded-xl border border-line bg-card object-contain p-1" />;
}
