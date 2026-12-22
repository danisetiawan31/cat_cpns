"use client";

import { ImagePlusIcon } from "lucide-react";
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
  /** Di baris opsi: tombol ikon, dan pratinjau kecil di bawah barisnya. */
  compact?: boolean;
};

export function ImageField({ name, label, initialUrl, onBusyChange, compact = false }: Props) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const choose = () => input.current?.click();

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

  const fields = (
    <>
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
    </>
  );
  const preview = url && (
    // eslint-disable-next-line @next/next/no-img-element -- gambar dari Storage, ukurannya tidak diketahui
    <img
      src={url}
      alt={`Pratinjau ${label}`}
      className={`max-w-full self-start rounded-xl border border-line bg-card ${compact ? "max-h-20" : "max-h-40"}`}
    />
  );
  const actions = (
    <>
      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={choose} className="rounded-full px-4">
        {busy ? "Mengunggah…" : url ? "Ganti gambar" : `Tambah ${label}`}
      </Button>
      {url && !busy && (
        <Button type="button" variant="ghost" size="sm" onClick={() => setUrl("")} aria-label={`Hapus ${label}`} className="rounded-full">
          Hapus
        </Button>
      )}
    </>
  );
  const problem = error && (
    <p role="alert" className="basis-full text-sm text-ink-rose">
      {error}
    </p>
  );

  if (!compact) {
    return (
      <div className="flex flex-col gap-2">
        {fields}
        {preview}
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
        {problem}
      </div>
    );
  }

  return (
    <>
      {fields}
      {url ? (
        <div className="flex basis-full flex-wrap items-center gap-2 pl-13">
          {preview}
          {actions}
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={busy}
          onClick={choose}
          aria-label={busy ? `Mengunggah ${label}` : `Tambah ${label}`}
          title={`Tambah ${label}`}
          className="size-11 rounded-[14px]"
        >
          <ImagePlusIcon className={busy ? "animate-pulse" : undefined} aria-hidden />
        </Button>
      )}
      {problem}
    </>
  );
}
