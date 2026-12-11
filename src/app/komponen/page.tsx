import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Showcase } from "./showcase";

export const metadata: Metadata = { title: "Pratinjau komponen" };

// Hanya untuk development; di produksi halaman ini tidak ada.
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Showcase />;
}
