"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Soal" },
  { href: "/admin/impor", label: "Impor" },
];

export function AdminNav() {
  return <NavLinks pathname={usePathname()} />;
}

// Dipakai juga sebagai tampilan sementara saat alamat halaman belum diketahui.
export function NavLinks({ pathname }: { pathname: string }) {
  // Halaman tambah dan ubah soal masih termasuk menu Soal.
  const current = pathname && (pathname.startsWith("/admin/impor") ? "/admin/impor" : "/admin");

  return (
    <nav className="flex gap-1 md:flex-col">
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={current === item.href ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium",
            current === item.href ? "bg-primary-soft font-bold text-primary" : "hover:bg-accent",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
