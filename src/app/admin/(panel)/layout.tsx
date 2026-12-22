import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { SignOutButton } from "@/app/admin/sign-out-button";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/lib/auth";
import { AdminNav, NavLinks } from "./admin-nav";
import { navItemClass } from "./bits";

export default function PanelLayout({ children }: { children: ReactNode }) {
  // Membaca sesi harus di dalam Suspense (cacheComponents).
  return (
    <Suspense fallback={<p className="p-6">Memuat…</p>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: ReactNode }) {
  const supabase = await requireAdmin();
  const { count, error } = await supabase.from("questions").select("id", { count: "exact", head: true }).eq("status", "draft");
  if (error) throw new Error(`Gagal menghitung draf: ${error.message}`);
  const drafts = count ?? 0;

  return (
    <div className="flex w-full flex-1 flex-col bg-page md:flex-row">
      {/* Di HP menu berada di atas; di laptop menjadi kolom samping. */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-card px-4 py-3 md:sticky md:top-0 md:h-dvh md:w-59 md:shrink-0 md:flex-col md:flex-nowrap md:items-stretch md:justify-start md:gap-1.5 md:border-r md:border-b-0 md:px-4 md:py-6">
        <div className="md:px-1.5">
          <Logo round />
          <p className="mt-2.5 mb-3 hidden w-fit rounded-full bg-tint-lavender px-2.5 py-1 text-xs font-bold text-ink-lavender md:block">
            Ruang admin
          </p>
        </div>
        {/* Di HP menu utama turun ke baris kedua, dan dua tombol di kanan logo cukup ikonnya. */}
        <div className="order-last w-full md:order-none">
          <Suspense fallback={<NavLinks pathname="" drafts={drafts} />}>
            <AdminNav drafts={drafts} />
          </Suspense>
        </div>
        <div className="flex items-center gap-1 md:mt-auto md:flex-col md:items-stretch">
          <Link href="/" className={`${navItemClass} font-medium text-slate-700 hover:bg-page`}>
            <ExternalLinkIcon className="size-4.5" aria-hidden />
            <span className="sr-only md:not-sr-only">Lihat situs</span>
          </Link>
          <SignOutButton />
        </div>
      </header>
      {/* Dua cahaya pudar di atas: biru di kanan, persik di kiri. */}
      <main className="min-w-0 flex-1 bg-[radial-gradient(520px_260px_at_100%_0%,rgb(147_170_255/0.2),transparent_70%),radial-gradient(420px_240px_at_0%_0%,rgb(253_196_150/0.16),transparent_70%)] bg-no-repeat px-4 py-6 md:px-9 md:py-8">
        <div className="mx-auto flex max-w-250 flex-col gap-4.5">{children}</div>
      </main>
    </div>
  );
}
