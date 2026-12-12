"use client";

import { cn } from "cn";
import { ArrowRightIcon, BookOpenIcon, ClockIcon, HouseIcon, MenuIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";

import { Logo } from "@/components/logo";

const links = [
  { href: "/", label: "Beranda", icon: HouseIcon },
  { href: "/latihan", label: "Latihan", icon: BookOpenIcon },
  { href: "/tryout", label: "Tryout", icon: ClockIcon },
];

const focus = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
const cta =
  "inline-flex items-center justify-center gap-2 bg-linear-to-br from-primary to-[#4f46e5] font-bold text-white hover:brightness-110";

type Props = {
  /** Halaman yang sedang dibuka. */
  current?: "/" | "/latihan" | "/tryout";
  /** Menggantikan perpindahan bawaan saat tautan halaman ini diklik. */
  onCurrentClick?: () => void;
};

/** Navbar beranda dan tryout: kapsul melayang yang tetap menempel; di HP tautannya dibuka lewat tombol menu. */
export function SiteHeader({ current = "/", onCurrentClick }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  // Di halaman tryout tombolnya hanya menunjuk ke halaman itu sendiri.
  const withCta = current !== "/tryout";

  function follow(event: MouseEvent, href: string) {
    close();
    if (href !== current || !onCurrentClick) return;
    event.preventDefault();
    onCurrentClick();
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 px-4 pt-3">
      <div className="relative mx-auto flex h-14 w-full max-w-276 items-center gap-3 rounded-full border border-slate-200 bg-white pr-1.5 pl-2.5 shadow-[0_10px_30px_-18px_rgb(10_15_60/0.4)] md:h-13 md:pr-2">
        <div className="flex md:flex-1">
          <Link href="/" onClick={close} className={cn("flex min-h-11 items-center rounded-full", focus)}>
            <Logo round />
          </Link>
        </div>
        <nav aria-label="Utama" className="flex gap-1 rounded-full bg-indigo-50 p-1 text-[13.5px] font-semibold max-md:hidden">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={(event) => follow(event, href)}
              aria-current={href === current ? "page" : undefined}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full px-3.5",
                href === current ? "bg-white text-blue-700 shadow-[0_2px_8px_rgb(30_58_138/0.16)]" : "text-slate-700 hover:text-blue-700",
                focus,
              )}
            >
              <Icon className="size-4" aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 justify-end">
          {withCta && (
            <Link href="/tryout" className={cn(cta, "h-9 rounded-full px-4 text-[13px] max-md:hidden", focus)}>
              Mulai tryout <ArrowRightIcon className="size-3.5" aria-hidden />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="menu-hp"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className={cn("flex size-11 cursor-pointer items-center justify-center rounded-full bg-indigo-50 text-blue-700 md:hidden", focus)}
          >
            {open ? <XIcon className="size-5" aria-hidden /> : <MenuIcon className="size-5" aria-hidden />}
          </button>
        </div>
        {open && (
          <nav
            id="menu-hp"
            aria-label="Menu"
            className="absolute inset-x-0 top-16 flex flex-col gap-0.5 rounded-3xl border border-slate-200 bg-white p-2 text-sm font-semibold shadow-[0_30px_50px_-24px_rgb(10_15_60/0.5)] md:hidden"
          >
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={(event) => follow(event, href)}
                aria-current={href === current ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-full px-3.5",
                  href === current ? "bg-primary-soft text-blue-700" : "text-slate-700",
                  focus,
                )}
              >
                <Icon className="size-4.5" aria-hidden /> {label}
              </Link>
            ))}
            {withCta && (
              <Link href="/tryout" onClick={close} className={cn(cta, "mt-1.5 h-11 rounded-full", focus)}>
                Mulai tryout <ArrowRightIcon className="size-4" aria-hidden />
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
