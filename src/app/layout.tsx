import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Latihan CAT",
  description: "Latihan soal tes CAT untuk seleksi CPNS.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
