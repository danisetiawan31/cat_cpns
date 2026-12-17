"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { checkImageFile } from "@/lib/questions/image-file";
import { uploadImage } from "./upload-image";

type Props = {
  /** Nama isian form yang membawa alamat gambar. */
  name: string;
  /** Dipakai untuk nama tombol bagi pembaca layar, mis. "gambar opsi A". */
  label: string;
  initialUrl: string | null;
  /** Dipanggil saat unggahan mulai (true) dan selesai (false), supaya form menahan "Simpan". */
  onBusyChange: (busy: boolean) => void;
  compact?: boolean;
};

export function ImageField({ name, label, initialUrl, onBusyChange, compact = false }: Props) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    onBusyChange(true);
    try {
      setUrl(await uploadImage(file));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal mengunggah gambar.");
    } finally {
      setBusy(false);
      onBusyChange(false);
      // Berkas yang sama boleh dipilih lagi setelah gagal.
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name={name} value={url} />
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => void pick(event.target.files?.[0])}
      />
      {url && (
        // eslint-disable-next-line @next/next/no-img-element -- gambar dari Storage, ukurannya tidak diketahui
        <img
          src={url}
          alt={`Pratinjau ${label}`}
          className={compact ? "max-h-20 max-w-full self-start rounded-md border" : "max-h-40 max-w-full self-start rounded-md border"}
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? "Mengunggah…" : url ? `Ganti ${label}` : `Tambah ${label}`}
        </Button>
        {url && !busy && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setUrl("")}>
            Hapus {label}
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
