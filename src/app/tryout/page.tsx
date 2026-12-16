import { ClockIcon } from "lucide-react";
import type { Metadata } from "next";

import { PageHeading } from "@/components/page-heading";
import { MAIN_TEST_TYPE } from "@/lib/config";
import { getTestOutline } from "@/lib/practice/data";
import { getTryoutInfo } from "@/lib/tryout/data";
import { BrandPage } from "./brand-page";
import { SkbCard, SkdCard } from "./test-cards";

export const metadata: Metadata = { title: "Tryout · Latihan CAT" };

export default async function TryoutPage() {
  const [info, skd] = await Promise.all([getTryoutInfo(MAIN_TEST_TYPE), getTestOutline("skd")]);

  return (
    <BrandPage>
      <PageHeading icon={ClockIcon} title="Tryout" note="Pilih jenis tes. Waktu berjalan seperti ujian sungguhan." />
      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        <SkbCard info={info} />
        <SkdCard outline={skd} />
      </div>
    </BrandPage>
  );
}
