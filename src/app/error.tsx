"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">Halaman belum bisa dimuat</h1>
      <p className="text-muted-foreground">Ada gangguan saat mengambil data. Coba lagi sebentar.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <Button onClick={() => retry()}>Coba lagi</Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Ke beranda
        </Link>
      </div>
    </main>
  );
}
