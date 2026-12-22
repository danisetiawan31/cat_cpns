"use client";

import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import { useState, type DragEvent } from "react";

const tones = {
  blue: { zone: "border-[#b9c9f8] bg-[#f4f7fe]", title: "text-ink-blue" },
  lavender: { zone: "border-[#cfc6f3] bg-[#f6f4fd]", title: "text-ink-lavender" },
};

type Props = {
  id: string;
  /** Nama isian bagi pembaca layar. */
  label: string;
  title: string;
  hint: string;
  /** Tulisan tombol di dalam kotak. */
  action: string;
  icon: LucideIcon;
  accept: string;
  multiple?: boolean;
  disabled: boolean;
  tone: keyof typeof tones;
  onFiles: (files: File[]) => void;
};

/** Kotak pilih file yang juga menerima file yang ditarik ke atasnya. */
export function FileDrop({ id, label, title, hint, action, icon: Icon, accept, multiple, disabled, tone, onFiles }: Props) {
  const [over, setOver] = useState(false);

  function give(list: FileList | null) {
    const files = [...(list ?? [])];
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    if (!disabled) give(event.dataTransfer.files);
  }

  return (
    <label
      htmlFor={id}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={drop}
      className={cn(
        "flex cursor-pointer flex-wrap items-center gap-4 rounded-[18px] border-2 border-dashed p-5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        tones[tone].zone,
        over && "border-solid border-ring",
        disabled && "cursor-default opacity-60",
      )}
    >
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-label={label}
        className="sr-only"
        onChange={(event) => {
          give(event.target.files);
          // Dikosongkan supaya file yang sama bisa dipilih lagi setelah diperbaiki.
          event.target.value = "";
        }}
      />
      <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-card" aria-hidden>
        <Icon className={cn("size-5", tones[tone].title)} />
      </span>
      <span className="min-w-40 flex-1">
        <span className={cn("block text-sm font-bold break-all", tones[tone].title)}>{title}</span>
        <span className="block text-[13px] text-slate-600">{hint}</span>
      </span>
      <span className="flex min-h-11 items-center rounded-full border border-input bg-card px-4 text-sm font-semibold md:min-h-10">{action}</span>
    </label>
  );
}
