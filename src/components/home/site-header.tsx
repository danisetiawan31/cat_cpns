import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";

const links = [
  { href: "/#topik", label: "Latihan" },
  { href: "/tryout", label: "Tryout" },
];

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center gap-6 px-4 py-4 md:px-6">
      <Link href="/" className="mr-auto rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <Logo />
      </Link>
      <nav className="flex gap-6 text-sm font-medium text-slate-700 max-sm:hidden">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="hover:text-primary">
            {link.label}
          </Link>
        ))}
      </nav>
      <Link href="/#topik" className={buttonVariants({ variant: "cta" })}>
        Mulai latihan <ArrowRightIcon aria-hidden />
      </Link>
    </header>
  );
}
