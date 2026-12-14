import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

/** Halaman pendek untuk hal yang belum atau tidak ada, dengan satu jalan keluar. */
export function Notice({ title, text, href, label }: { title: string; text: string; href: string; label: string }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-muted-foreground">{text}</p>
      <Link href={href} className={buttonVariants({ className: "mt-3" })}>
        {label}
      </Link>
    </main>
  );
}
