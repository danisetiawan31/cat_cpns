import { Skeleton } from "@/components/ui/skeleton";

// Ditampilkan selagi daftar topik dibaca dari database.
export function HomeSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 md:px-6" role="status" aria-label="Memuat daftar topik">
      <Skeleton className="mt-11 h-56 rounded-[1.25rem] bg-secondary md:mt-16" />
      {/*
        Tautan "/#topik" dari halaman lain mencari id ini sebelum datanya selesai dimuat.
        Setinggi layar supaya bagian di bawahnya tidak terlihat; kalau terlihat, browser ikut
        menggeser layar saat isi asli masuk.
      */}
      <div id="topik" className="min-h-dvh scroll-mt-20 pt-11 md:pt-18">
        <Skeleton className="mb-5 h-9 w-full max-w-xs bg-secondary" />
        <div className="grid grid-cols-2 gap-2.5 md:gap-3.5 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-44 rounded-[1.125rem] bg-secondary" />
          ))}
        </div>
      </div>
    </div>
  );
}
