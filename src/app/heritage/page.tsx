import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getBusinessSettings } from "@/lib/data";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Our Heritage | Family Jewellery House in Thiruvalla",
  description:
    "Discover the story, values, and craftsmanship behind Vyshakh Jewellers at Cross Junction, Thiruvalla, Kerala.",
  alternates: { canonical: "/heritage" },
};

export default async function HeritagePage() {
  const settings = await getBusinessSettings();

  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-14 border-b border-[#D4AF37]/40">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
            {settings.primary_tagline}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
            Our Heritage &amp; Values
          </h1>
          <p className="mt-3 text-sm text-[#F2DDC3]/85">
            {settings.secondary_tagline}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
            {settings.years_experience_confirmed
              ? settings.years_experience_text
              : "Family-Run Tradition"}
          </p>
          <h2 className="font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
            A Cornerstone of Trust in Thiruvalla
          </h2>
          <p className="text-base text-[#291811]/85 leading-relaxed">
            Located at Puthenparakkal Building, M C Road, Cross Junction in Thiruvalla, Vyshakh Jewellers is a family-run jewellery house serving local families with traditional and contemporary gold and silver ornaments.
          </p>
          <p className="text-sm text-[#291811]/80 leading-relaxed">
            What sets our showroom apart is our in-house workshop—where master goldsmiths handcraft custom pieces, restore cherished family heirlooms, and perform precision repairs under one roof.
          </p>
        </div>
        <div className="lg:col-span-6 relative aspect-[4/3] w-full overflow-hidden border border-[#A67C32]/40">
          <Image
            src="/images/hero-kerala-bridal.jpg"
            alt="Traditional Kerala Gold Jewellery at Vyshakh Jewellers, Thiruvalla"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </section>

      {/* Significance of the VJ Emblem & Weighing Scale */}
      <section className="bg-[#F2DDC3]/45 border-y border-[#A67C32]/25 py-16">
        <div className="mx-auto max-w-5xl px-4 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4 flex justify-center">
            <BrandLogo variant="emblem" className="w-64" />
          </div>
          <div className="md:col-span-8 space-y-3">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.22em] text-[#A67C32]">
              Symbol of Identity &amp; Fairness
            </p>
            <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#650D16]">
              The VJ Emblem &amp; Weighing Scale
            </h2>
            <p className="text-sm text-[#291811]/85 leading-relaxed">
              Our official emblem unites the distinctive <strong>VJ</strong> monogram with a traditional royal figure holding a classic weighing scale—gold ornaments resting in the lower-left pan and the standard weight in the raised right pan. It stands as a timeless reminder of our founding commitment: honest weight, verified purity, and transparent dealings with every family who walks through our doors.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#A67C32]/40">
          <Image
            src="/images/product-necklaces.jpg"
            alt="Vyshakh Jewellers Signature Gold Necklaces"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
        <div className="space-y-4">
          <h3 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#650D16]">
            Experience Our Showroom in Person
          </h3>
          <p className="text-sm text-[#291811]/80 leading-relaxed">
            Whether you are selecting bridal gold, commissioning a bespoke ornament, or entrusting an heirloom for restoration, our team welcomes you to Cross Junction, Thiruvalla.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/collections"
              className="bg-[#650D16] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#FFF8EF] hover:bg-[#38090D]"
            >
              Explore Collections
            </Link>
            <Link
              href="/contact"
              className="border border-[#650D16] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF]"
            >
              Visit Showroom
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
