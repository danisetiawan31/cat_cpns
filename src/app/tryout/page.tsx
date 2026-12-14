import { ClockIcon } from "lucide-react";
import type { Metadata } from "next";

import { PageHeading } from "@/components/page-heading";
import { MAIN_TEST_TYPE } from "@/lib/config";
import { getTryoutInfo } from "@/lib/tryout/data";
import { BrandPage } from "./brand-page";
import { SkbCard, SkdCard } from "./test-cards";

export const metadata: Metadata = { title: "Tryout · Latihan CAT" };

export default async function TryoutPage() {
  const info = await getTryoutInfo(MAIN_TEST_TYPE);

  return (
    <BrandPage>
      <PageHeading icon={ClockIcon} title="Tryout" note="Pilih jenis tes. Waktu berjalan seperti ujian sungguhan." />
      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        <SkbCard info={info} />
        <SkdCard />
      </div>
    </BrandPage>
  );
}
