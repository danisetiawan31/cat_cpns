import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main
      className="mx-auto flex w-full max-w-282 flex-1 flex-col gap-5 px-4 py-20 sm:px-6"
      role="status"
      aria-label="Memuat tryout"
    >
      <Skeleton className="h-9 w-full max-w-lg bg-secondary" />
      <Skeleton className="h-5 w-full max-w-md bg-secondary" />
      <Skeleton className="h-80 rounded-xl bg-secondary" />
    </main>
  );
}
