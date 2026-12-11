import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-190 flex-col gap-4 px-4 py-12" role="status" aria-label="Memuat soal">
      <Skeleton className="h-4 w-32 bg-secondary" />
      <Skeleton className="h-20 bg-secondary" />
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-13 rounded-xl bg-secondary" />
      ))}
    </main>
  );
}
