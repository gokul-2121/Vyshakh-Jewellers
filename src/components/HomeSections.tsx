"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Award,
  Calculator,
  Calendar,
  Clock,
  Hammer,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";
import { BrandLogo } from "./BrandLogo";
import { buildWhatsAppUrl } from "@/lib/security";
import { formatIstTimestamp } from "@/lib/rates/validator";
import type {
  BusinessSettings,
  Category,
  Collection,
  CustomerReview,
  Product,
} from "@/lib/types";
import type { CentralPublishedRateBundle } from "@/lib/rates/types";

interface HomeSectionsProps {
  settings: BusinessSettings;
  rateBundle: CentralPublishedRateBundle;
  categories: Category[];
  collections: Collection[];
  featuredProducts: Product[];
  reviews: CustomerReview[];
}

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.65, ease: "easeOut" as const },
};

export function HomeSections({
  settings,
  rateBundle,
  categories,
  collections,
  featuredProducts,
  reviews,
}: HomeSectionsProps) {
  const { locale, t } = useStore();

  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    "Hello Vyshakh Jewellers, I would like to connect with your Thiruvalla showroom."
  );

  return (
    <div>
      {/* SECTION 1: CINEMATIC HERO */}
      <section className="relative overflow-hidden bg-[#F2DDC3] border-b border-[#A67C32]/30">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12 min-h-[600px]">
          <div className="lg:col-span-6 flex flex-col justify-center px-6 py-14 lg:py-20 lg:pr-12">
            <div className="mb-5 flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#D4AF37] bg-[#38090D] shadow-sm">
                <Image
                  src="/images/vj-emblem-circle.png"
                  alt="Vyshakh Jewellers Royal Emblem"
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#A67C32]">
                {t.hero.tagline}
              </p>
            </div>
            <h1 className="font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-[#650D16]">
              {t.hero.headline}
            </h1>
            <p className="mt-5 max-w-xl text-base sm:text-lg text-[#291811]/85 leading-relaxed">
              {t.hero.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/collections"
                className="border border-[#D4AF37] bg-[#650D16] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D] transition-colors"
              >
                {t.hero.primaryCta}
              </Link>
              <Link
                href="/contact"
                className="border border-[#650D16] bg-transparent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF] transition-colors"
              >
                {t.hero.secondaryCta}
              </Link>
            </div>
            <p className="mt-8 text-xs tracking-wider text-[#291811]/65 uppercase">
              {settings.address_line2} • {settings.opening_hours_mon_sat}
            </p>
          </div>

          <div className="lg:col-span-6 relative min-h-[380px] lg:min-h-full">
            <Image
              src="/images/hero-kerala-bridal.jpg"
              alt="Traditional Kerala 22K gold jewellery draped on royal burgundy silk at Vyshakh Jewellers"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#38090D]/55 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#F2DDC3]/35 lg:via-transparent" />
          </div>
        </div>
      </section>

      {/* SECTION 2: TRUST STRIP */}
      <section className="bg-[#FFF8EF] border-b border-[#A67C32]/25 py-10">
        <div className="mx-auto max-w-7xl px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5 p-4 border border-[#A67C32]/25 bg-[#F2DDC3]/25">
            <ShieldCheck className="h-6 w-6 text-[#650D16] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[#650D16]">
                {t.trust.purity}
              </h2>
              <p className="mt-1 text-xs text-[#291811]/75 leading-relaxed">
                {settings.certifications_verified
                  ? "BIS Hallmarked 916 gold & certified pure silver."
                  : t.trust.purityDesc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 border border-[#A67C32]/25 bg-[#F2DDC3]/25">
            <Hammer className="h-6 w-6 text-[#650D16] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[#650D16]">
                {t.trust.craftsmen}
              </h2>
              <p className="mt-1 text-xs text-[#291811]/75 leading-relaxed">
                {t.trust.craftsmenDesc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 border border-[#A67C32]/25 bg-[#F2DDC3]/25">
            <Sparkles className="h-6 w-6 text-[#650D16] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[#650D16]">
                {t.trust.tradition}
              </h2>
              <p className="mt-1 text-xs text-[#291811]/75 leading-relaxed">
                {t.trust.traditionDesc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 border border-[#A67C32]/25 bg-[#F2DDC3]/25">
            <Scale className="h-6 w-6 text-[#650D16] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[#650D16]">
                {t.trust.pricing}
              </h2>
              <p className="mt-1 text-xs text-[#291811]/75 leading-relaxed">
                {t.trust.pricingDesc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SHOP BY CATEGORY */}
      <motion.section {...fadeUp} className="py-16 lg:py-20 bg-[#FFF8EF]">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
              Curated Departments
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
              {t.sections.shopByCategory}
            </h2>
            <div className="mx-auto mt-3 h-0.5 w-16 bg-[#D4AF37]" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections?category=${cat.slug}`}
                className="group relative overflow-hidden border border-[#A67C32]/30 bg-[#F2DDC3]/30 hover:border-[#D4AF37] transition-all"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src={cat.image_url || "/images/product-necklaces.jpg"}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#38090D]/80 via-[#38090D]/20 to-transparent" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3.5 text-[#FFF8EF]">
                  <h3 className="font-[family-name:var(--font-cormorant)] text-lg sm:text-xl font-semibold">
                    {locale === "ml" && cat.name_ml ? cat.name_ml : cat.name}
                  </h3>
                  <span className="text-[11px] uppercase tracking-widest text-[#D4AF37]">
                    Explore →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </motion.section>

      {/* SECTION 4: SIGNATURE COLLECTIONS */}
      <motion.section {...fadeUp} className="py-16 lg:py-20 bg-[#F2DDC3]/45 border-y border-[#A67C32]/25">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
              Editorial Editions
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
              {t.sections.signatureCollections}
            </h2>
            <div className="mx-auto mt-3 h-0.5 w-16 bg-[#D4AF37]" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((col) => (
              <Link
                key={col.id}
                href={`/collections?collection=${col.slug}`}
                className="group border border-[#A67C32]/35 bg-[#FFF8EF] overflow-hidden hover:border-[#650D16] transition-all"
              >
                <div className="relative h-56 w-full overflow-hidden">
                  <Image
                    src={col.banner_image_url || "/images/hero-kerala-bridal.jpg"}
                    alt={col.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 1024px) 100vw, 33vw"
                  />
                </div>
                <div className="p-5">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#A67C32]">
                    {col.subtitle}
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
                    {locale === "ml" && col.name_ml ? col.name_ml : col.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#291811]/75 line-clamp-2">
                    {col.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </motion.section>

      {/* SECTION 5: FEATURED JEWELLERY */}
      <motion.section {...fadeUp} className="py-16 lg:py-20 bg-[#FFF8EF]">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
                Showroom Highlights
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
                {t.sections.featuredJewellery}
              </h2>
            </div>
            <Link
              href="/collections"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-[#650D16] border-b border-[#D4AF37] pb-1 hover:text-[#38090D]"
            >
              View Complete Catalogue →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={settings.whatsapp_number}
              />
            ))}
          </div>
        </div>
      </motion.section>

      {/* SECTION 6: GOLD AND SILVER RATE */}
      <section className="velvet-burgundy text-[#F2DDC3] py-16 lg:py-20 border-y-2 border-[#D4AF37]/50">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
                <TrendingUp className="h-4 w-4" />
                <span>Thiruvalla Bullion &amp; Retail Desk</span>
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#FFF8EF]">
                {rateBundle.isStale && rateBundle.latestDate
                  ? `Last Verified Gold & Silver Rates (${rateBundle.latestDate})`
                  : t.sections.todaysRates}
              </h2>
              <p className="mt-1 text-xs text-[#F2DDC3]/80">
                Source: {rateBundle.sourceSummary}
                {rateBundle.latestDate ? ` • Rate Date: ${rateBundle.latestDate}` : ""}
                {rateBundle.latestPublishedAt
                  ? ` • Last Updated: ${formatIstTimestamp(rateBundle.latestPublishedAt)}`
                  : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/gold-rates"
                className="border border-[#D4AF37] bg-transparent px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#F2DDC3] hover:bg-[#D4AF37] hover:text-[#38090D] transition-colors"
              >
                {t.common.viewGoldRates}
              </Link>
              <Link
                href="/calculator"
                className="inline-flex items-center gap-2 bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#38090D] hover:bg-[#F2DDC3] transition-colors"
              >
                <Calculator className="h-4 w-4" />
                <span>{t.common.calculatePrice}</span>
              </Link>
            </div>
          </div>

          {rateBundle.isStale && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-[#D4AF37]/50 bg-[#38090D]/80 px-4 py-3 text-xs text-[#F2DDC3]">
              <p>{rateBundle.staleReason}</p>
              <Link
                href="/contact"
                className="border border-[#D4AF37] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#38090D]"
              >
                Contact Store
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              {
                label: "22K Gold / Gram",
                value: rateBundle.gold22k?.price_per_gram ?? null,
              },
              {
                label: "22K Gold / Sovereign (8g)",
                value: rateBundle.gold22k?.price_per_sovereign ?? null,
              },
              {
                label: "24K Gold / Gram",
                value: rateBundle.gold24k?.price_per_gram ?? null,
              },
              {
                label: "18K Gold / Gram",
                value: rateBundle.gold18k?.price_per_gram ?? null,
              },
              {
                label: "Silver / Gram",
                value: rateBundle.silver999?.price_per_gram ?? null,
              },
              {
                label: "Silver / Kilogram",
                value: rateBundle.silver999?.price_per_kg ?? null,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="border border-[#D4AF37]/40 bg-[#38090D]/70 p-4 text-center"
              >
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#F2DDC3]/80">
                  {item.label}
                </p>
                {item.value !== null ? (
                  <p className="mt-2 font-[family-name:var(--font-cormorant)] text-2xl sm:text-3xl font-bold text-[#D4AF37]">
                    ₹{Number(item.value).toLocaleString("en-IN")}
                  </p>
                ) : (
                  <p className="mt-3 text-xs font-medium text-[#F2DDC3]/75">
                    Enquire at Store
                  </p>
                )}
              </div>
            ))}
          </div>

          <p className="mt-5 text-[11px] text-[#F2DDC3]/75 text-center">
            {rateBundle.disclaimer}
          </p>
        </div>
      </section>

      {/* SECTION 7: IN-HOUSE CRAFTSMANSHIP */}
      <motion.section {...fadeUp} className="py-16 lg:py-20 bg-[#FFF8EF]">
        <div className="mx-auto max-w-7xl px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 relative aspect-[4/3] w-full overflow-hidden border border-[#A67C32]/40">
            <Image
              src="/images/craftsmanship-workshop.jpg"
              alt="Master goldsmith crafting traditional 22K gold jewellery at Vyshakh Jewellers"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
              In-House Workshop • Thiruvalla
            </p>
            <h2 className="font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
              {t.sections.craftsmanshipHeadline}
            </h2>
            <p className="text-base text-[#291811]/85 leading-relaxed">
              Unlike retail-only showrooms, Vyshakh Jewellers houses master goldsmiths dedicated to traditional Kerala craftsmanship, bespoke custom manufacturing, precision repairs, and heirloom restoration.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#291811]">
              <li className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#A67C32]" /> Custom Jewellery Manufacturing
              </li>
              <li className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[#A67C32]" /> Precision Soldering &amp; Sizing
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#A67C32]" /> Heirloom Restoration
              </li>
              <li className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#A67C32]" /> Old Gold Exchange Evaluation
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                href="/services"
                className="border border-[#650D16] bg-[#650D16] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D] transition-colors"
              >
                Explore Our Services
              </Link>
              <Link
                href="/custom-design"
                className="border border-[#650D16] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF] transition-colors"
              >
                Commission Custom Design
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      {/* SECTION 8: REPAIR & RESTORATION */}
      <motion.section {...fadeUp} className="py-16 lg:py-20 bg-[#F2DDC3]/45 border-y border-[#A67C32]/25">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
              Care for Your Cherished Pieces
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
              {t.sections.repairTitle}
            </h2>
            <p className="mt-3 text-sm text-[#291811]/80">
              Every ornament is assessed transparently in person before work begins—never promising fixed timelines without careful inspection.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
            {[
              "Professional Soldering",
              "Polishing & Buffing",
              "Jewellery Restoration",
              "Ring Resizing",
              "Bangle & Bracelet Adjustments",
              "Stone Setting & Replacement",
              "Jewellery Redesign",
              "Repair Status Tracking",
            ].map((srv) => (
              <div
                key={srv}
                className="border border-[#A67C32]/30 bg-[#FFF8EF] p-4 text-center"
              >
                <p className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[#650D16]">
                  {srv}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/services#book-repair"
              className="border border-[#650D16] bg-[#650D16] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D] transition-colors"
            >
              {settings.free_assessment_confirmed
                ? "Request a Free Assessment"
                : "Request an Assessment"}
            </Link>
            <Link
              href="/repair-tracking"
              className="border border-[#650D16] bg-[#FFF8EF] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF] transition-colors"
            >
              Track Existing Repair
            </Link>
          </div>
        </div>
      </motion.section>

      {/* SECTION 9: BRIDAL EXPERIENCE */}
      <section className="relative velvet-burgundy text-[#FFF8EF] py-20 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
              Vyshakh Bridal Atelier
            </p>
            <h2 className="font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold leading-tight">
              {t.sections.bridalHeadline}
            </h2>
            <p className="text-base text-[#F2DDC3]/90 max-w-xl leading-relaxed">
              From traditional Kerala Kasu Mala and Manga Mala ensembles to bespoke bridal chokers, let our family craft the heirloom ornaments for your wedding day.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/bridal"
                className="bg-[#D4AF37] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#38090D] hover:bg-[#F2DDC3] transition-colors"
              >
                Explore Bridal Collections
              </Link>
              <Link
                href="/contact?type=bridal_consultation"
                className="border border-[#D4AF37] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#F2DDC3] hover:bg-[#D4AF37] hover:text-[#38090D] transition-colors"
              >
                Book a Bridal Consultation
              </Link>
              <Link
                href="/custom-design"
                className="border border-[#F2DDC3]/40 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#F2DDC3] hover:border-[#D4AF37] transition-colors"
              >
                Request Custom Bridal Jewellery
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 relative aspect-[4/3] w-full overflow-hidden border border-[#D4AF37]/50">
            <Image
              src="/images/product-necklaces.jpg"
              alt="Kerala Bridal Gold Necklaces at Vyshakh Jewellers"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
        </div>
      </section>

      {/* SECTION 10: OUR HERITAGE */}
      <motion.section {...fadeUp} className="py-16 lg:py-20 bg-[#FFF8EF]">
        <div className="mx-auto max-w-7xl px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 flex justify-center">
            <BrandLogo variant="emblem" className="w-full max-w-[360px]" />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
                {settings.years_experience_confirmed
                  ? settings.years_experience_text
                  : "Family-Run Heritage Showroom"}
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
                {t.sections.heritageTitle}
              </h2>
            </div>
            <p className="text-base text-[#291811]/85 leading-relaxed">
              Rooted in Thiruvalla, Vyshakh Jewellers is a family-run jewellery house built on personal relationships, honest weight, and traditional Kerala goldsmithing.
            </p>
            <p className="text-sm text-[#291811]/80 leading-relaxed">
              Our emblem—the royal figure holding the traditional weighing scale with gold in one pan and the standard weight in the other—symbolises our founding promise: unwavering fairness, purity, and respect for every customer.
            </p>
            <Link
              href="/heritage"
              className="inline-block border border-[#650D16] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF] transition-colors"
            >
              Read Our Story →
            </Link>
          </div>
        </div>
      </motion.section>

      {/* SECTION 11: VERIFIED CUSTOMER EXPERIENCES */}
      <section className="py-16 bg-[#F2DDC3]/45 border-y border-[#A67C32]/25">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
              Community Trust
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
              {t.sections.customerExperiences}
            </h2>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="border border-[#A67C32]/35 bg-[#FFF8EF] p-6 space-y-3"
                >
                  <div className="flex gap-1 text-[#D4AF37]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm italic text-[#291811]/85 leading-relaxed">
                    &ldquo;{rev.review_text}&rdquo;
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#650D16]">
                    {rev.customer_name}
                    {rev.location ? ` • ${rev.location}` : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-2xl border border-[#A67C32]/35 bg-[#FFF8EF] p-8 text-center space-y-3">
              <p className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
                Verified Customer Stories Coming Soon
              </p>
              <p className="text-sm text-[#291811]/75">
                We only publish authentic, owner-verified customer experiences. Visit our Thiruvalla showroom or share your feedback with our team.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 12: VISIT OUR SHOWROOM */}
      <section className="py-16 lg:py-20 bg-[#FFF8EF]">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
              Thiruvalla, Kerala
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
              {t.sections.visitShowroom}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 border border-[#A67C32]/35 bg-[#F2DDC3]/35 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="relative h-48 w-full overflow-hidden border border-[#A67C32]/30 bg-[#38090D]">
                  <Image
                    src="/images/craftsmanship-workshop.jpg"
                    alt="Vyshakh Jewellers Thiruvalla Showroom & Workshop"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 35vw"
                  />
                  <div className="absolute bottom-3 left-3 h-12 w-12 overflow-hidden rounded-full border border-[#D4AF37] bg-[#38090D] shadow-md">
                    <Image
                      src="/images/vj-emblem-circle.png"
                      alt="Vyshakh Jewellers Emblem"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="space-y-3 text-sm text-[#291811]">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-[#650D16] shrink-0 mt-1" />
                    <p>
                      <strong>{settings.brand_name}</strong>
                      <br />
                      {settings.address_line1}, {settings.address_line2}
                      <br />
                      {settings.city_state_pin}
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-[#650D16] shrink-0 mt-1" />
                    <div>
                      <p>Mon–Sat: {settings.opening_hours_mon_sat}</p>
                      <p className="text-xs text-[#291811]/70">
                        Sunday: {settings.sunday_hours}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="h-4 w-4 text-[#650D16] shrink-0 mt-1" />
                    <div>
                      <p>Landline: {settings.landline}</p>
                      <p>Mobile: {settings.mobile}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#650D16] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#FFF8EF] hover:bg-[#38090D]"
                >
                  <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
                  <span>WhatsApp Us</span>
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 border border-[#650D16] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Book Visit</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 border border-[#A67C32]/35 overflow-hidden min-h-[360px]">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31524.15432147396!2d76.55547!3d9.38456!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b0627e06c0c7f93%3A0x4e38cb1f8f51fe8a!2sThiruvalla%2C%20Kerala!5e0!3m2!1sen!2sin!4v1704461234567!5m2!1sen!2sin"
                className="h-full w-full min-h-[360px]"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Vyshakh Jewellers Thiruvalla Showroom Map"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
