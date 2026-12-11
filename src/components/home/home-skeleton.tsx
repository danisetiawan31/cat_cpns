import { Skeleton } from "@/components/ui/skeleton";

// Ditampilkan selagi daftar topik dibaca dari database.
export function HomeSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 md:px-6" role="status" aria-label="Memuat daftar topik">
      <Skeleton className="h-24 rounded-2xl bg-secondary" />
      <Skeleton className="mx-auto mt-16 mb-10 h-9 w-full max-w-md bg-secondary" />
      <div className="grid gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-40 rounded-2xl bg-secondary" />
        ))}
      </div>
    </div>
  );
}
