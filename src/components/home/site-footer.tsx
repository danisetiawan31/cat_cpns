import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center md:flex-row md:px-6">
        <Logo />
        <p className="text-[13px] text-muted-foreground">
          Bukan situs resmi BKN atau SSCASN. Dibuat untuk belajar mandiri.
        </p>
      </div>
    </footer>
  );
}
