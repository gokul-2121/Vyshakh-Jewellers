import type { Metadata } from "next";
import Link from "next/link";
import { Scale, ShieldCheck, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Old Gold Exchange in Thiruvalla",
  description:
    "Transparent old gold exchange assessment, weight verification, and purity evaluation at Vyshakh Jewellers, Thiruvalla, Kerala.",
  alternates: { canonical: "/old-gold-exchange" },
};

export default function OldGoldExchangePage() {
  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-14 border-b border-[#D4AF37]/40">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
            Fair &amp; Transparent Evaluation
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
            Old Gold Exchange
          </h1>
          <p className="mt-3 text-sm text-[#F2DDC3]/85">
            Exchange your old gold ornaments towards new handcrafted designs after transparent in-store weight and purity verification.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-[#A67C32]/35 bg-[#FFF8EF] p-6 space-y-2">
            <Scale className="h-6 w-6 text-[#650D16]" />
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              1. Weight Verification
            </h2>
            <p className="text-sm text-[#291811]/80">
              Your ornaments are weighed on calibrated precision scales right in front of you, separating non-gold stones or attachments transparently.
            </p>
          </div>

          <div className="border border-[#A67C32]/35 bg-[#FFF8EF] p-6 space-y-2">
            <ShieldCheck className="h-6 w-6 text-[#650D16]" />
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              2. Purity Evaluation
            </h2>
            <p className="text-sm text-[#291811]/80">
              Our specialists evaluate gold karatage and hallmarking to determine accurate net gold content without guesswork.
            </p>
          </div>

          <div className="border border-[#A67C32]/35 bg-[#FFF8EF] p-6 space-y-2">
            <Sparkles className="h-6 w-6 text-[#650D16]" />
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              3. Final Store Quotation
            </h2>
            <p className="text-sm text-[#291811]/80">
              You receive an honest quotation based on physical evaluation. Exchange values are never guaranteed remotely without inspection.
            </p>
          </div>
        </div>

        <div className="border border-[#A67C32]/40 bg-[#F2DDC3]/45 p-8 text-center space-y-4">
          <h3 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#650D16]">
            Book an In-Store Old Gold Assessment
          </h3>
          <p className="text-sm text-[#291811]/80 max-w-xl mx-auto">
            Visit our Cross Junction showroom in Thiruvalla or schedule an assessment appointment at your convenience.
          </p>
          <Link
            href="/contact?type=old_gold_exchange"
            className="inline-block bg-[#650D16] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D]"
          >
            Request Assessment Appointment
          </Link>
        </div>
      </section>
    </div>
  );
}
