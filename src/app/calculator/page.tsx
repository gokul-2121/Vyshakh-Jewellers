import type { Metadata } from "next";
import { getCalculatorSettings, getCentralPublishedRateBundle } from "@/lib/data";
import { CalculatorClient } from "@/components/CalculatorClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jewellery Price Calculator",
  description:
    "Calculate indicative gold and silver jewellery prices based on purity, weight, making charges, stone charges, and applicable GST at Vyshakh Jewellers.",
  alternates: { canonical: "/calculator" },
};

export default async function CalculatorPage() {
  const [rateBundle, settings] = await Promise.all([
    getCentralPublishedRateBundle(),
    getCalculatorSettings(),
  ]);

  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-14 border-b border-[#D4AF37]/40">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
            Transparent Estimation
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
            Jewellery Price Calculator
          </h1>
          <p className="mt-3 text-sm text-[#F2DDC3]/85">
            Explore an indicative breakdown of metal value, making charges, stone charges, and taxes.
          </p>
        </div>
      </section>

      <CalculatorClient rateBundle={rateBundle} settings={settings} />
    </div>
  );
}
