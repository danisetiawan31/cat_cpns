"use client";

import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function ZoomableImage({ src, alt, loading }: { src: string; alt: string; loading?: "lazy" }) {
  return (
    <Dialog>
      <DialogTrigger className="flex w-full cursor-zoom-in flex-col items-center gap-2 rounded-xl border bg-muted p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        {/* eslint-disable-next-line @next/next/no-img-element -- gambar dari Storage, ukurannya tidak diketahui */}
        <img src={src} alt={alt} loading={loading} className="max-h-72 max-w-full" />
        <span className="self-start text-xs text-muted-foreground">Klik gambar untuk memperbesar</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[min(92vw,64rem)]">
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="mt-8 max-h-[75vh] w-full object-contain" />
      </DialogContent>
    </Dialog>
  );
}
