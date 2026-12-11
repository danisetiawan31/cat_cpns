import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-12" role="status" aria-label="Memuat tryout">
      <Skeleton className="h-4 w-24 bg-secondary" />
      <Skeleton className="h-9 w-56 bg-secondary" />
      <Skeleton className="h-32 rounded-xl bg-secondary" />
      <Skeleton className="h-11 bg-secondary" />
    </main>
  );
}
