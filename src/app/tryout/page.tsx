import type { Metadata } from "next";

import { getTryoutInfo } from "@/lib/tryout/data";
import { TryoutApp } from "./tryout-app";

export const metadata: Metadata = { title: "Tryout · Latihan CAT" };

export default async function TryoutPage() {
  return <TryoutApp info={await getTryoutInfo("skb")} />;
}
