"use client";

import { cn } from "cn";
import { ListIcon, UploadIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItemClass } from "./bits";

const ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Bank soal", icon: ListIcon },
  { href: "/admin/impor", label: "Impor soal", icon: UploadIcon },
];

export function AdminNav({ drafts }: { drafts: number }) {
  return <NavLinks pathname={usePathname()} drafts={drafts} />;
}

// Dipakai juga sebagai tampilan sementara saat alamat halaman belum diketahui.
export function NavLinks({ pathname, drafts }: { pathname: string; drafts: number }) {
  // Halaman tambah dan ubah soal masih termasuk menu Bank soal.
  const current = pathname && (pathname.startsWith("/admin/impor") ? "/admin/impor" : "/admin");

  return (
    <nav className="flex gap-1 md:flex-col">
      {ITEMS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={current === href ? "page" : undefined}
          className={cn(navItemClass, current === href ? "bg-tint-blue font-bold text-blue-700" : "font-medium text-slate-700 hover:bg-page")}
        >
          <Icon className="size-4.5" aria-hidden />
          <span className="flex-1">{label}</span>
          {href === "/admin" && drafts > 0 && (
            <span className="rounded-full bg-tint-butter px-2 py-0.5 text-xs font-bold text-ink-butter">
              {drafts}
              <span className="sr-only"> draf</span>
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
