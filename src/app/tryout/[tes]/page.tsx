import type { Metadata } from "next";

import { TryoutApp } from "@/app/tryout/tryout-app";
import { Notice } from "@/components/notice";
import { readyTestType, TEST_TYPES } from "@/lib/config";
import { getTryoutInfo } from "@/lib/tryout/data";

export const metadata: Metadata = { title: "Tryout · Latihan CAT" };

export default async function TryoutTypePage({ params }: PageProps<"/tryout/[tes]">) {
  const { tes } = await params;
  const testType = readyTestType(tes);
  if (testType) return <TryoutApp key={testType} testType={testType} info={await getTryoutInfo(testType)} />;

  const known = TEST_TYPES.find((type) => type.code === tes);
  return known ? (
    <Notice title={`Tryout ${known.label} segera hadir`} text="Soalnya sedang disiapkan." href="/tryout" label="Pilih tryout lain" />
  ) : (
    <Notice title="Jenis tes tidak ditemukan" text="Alamatnya mungkin salah ketik." href="/tryout" label="Ke daftar tryout" />
  );
}
