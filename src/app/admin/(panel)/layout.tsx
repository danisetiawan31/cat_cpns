import { Suspense, type ReactNode } from "react";
import { SignOutButton } from "@/app/admin/sign-out-button";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/lib/auth";
import { AdminNav, NavLinks } from "./admin-nav";

export default function PanelLayout({ children }: { children: ReactNode }) {
  // Membaca sesi harus di dalam Suspense (cacheComponents).
  return (
    <Suspense fallback={<p className="p-6">Memuat…</p>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="flex w-full flex-1 flex-col md:flex-row">
      {/* Di HP menu berada di atas; di laptop menjadi kolom samping. */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted px-4 py-3 md:sticky md:top-0 md:h-dvh md:w-58 md:shrink-0 md:flex-col md:flex-nowrap md:items-stretch md:justify-start md:gap-4 md:border-r md:border-b-0 md:px-5 md:py-6">
        <div>
          <Logo />
          <p className="hidden text-xs font-semibold text-muted-foreground md:block">Admin</p>
        </div>
        <Suspense fallback={<NavLinks pathname="" />}>
          <AdminNav />
        </Suspense>
        <div className="md:mt-auto">
          <SignOutButton />
        </div>
      </header>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto flex max-w-240 flex-col gap-4">{children}</div>
      </main>
    </div>
  );
}
