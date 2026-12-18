import type { Metadata } from "next";
import {
  getApprovedRateHistory,
  getBusinessSettings,
  getCentralPublishedRateBundle,
} from "@/lib/data";
import { GoldRatesClient } from "@/components/GoldRatesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gold & Silver Rates in Thiruvalla, Kerala",
  description:
    "Check verified 22K gold per gram, 22K gold per sovereign (8g), 24K gold, 18K gold, and silver rates with historical charts at Vyshakh Jewellers, Thiruvalla.",
  alternates: { canonical: "/gold-rates" },
};

export default async function GoldRatesPage() {
  const [bundle, history, settings] = await Promise.all([
    getCentralPublishedRateBundle(),
    getApprovedRateHistory(730),
    getBusinessSettings(),
  ]);

  return (
    <GoldRatesClient
      initialBundle={bundle}
      initialHistory={history}
      storeMobile={settings.mobile}
    />
  );
}
