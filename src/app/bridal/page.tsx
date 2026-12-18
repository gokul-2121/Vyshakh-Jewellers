import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getBusinessSettings, getPublishedProducts } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";

export const metadata: Metadata = {
  title: "Bridal Jewellery Experience | Thiruvalla",
  description:
    "Explore traditional Kerala bridal gold collections—Kasu Mala, bridal chokers, bangles, and bespoke wedding ensembles at Vyshakh Jewellers.",
  alternates: { canonical: "/bridal" },
};

export default async function BridalPage() {
  const [products, settings] = await Promise.all([
    getPublishedProducts(),
    getBusinessSettings(),
  ]);

  const bridalProducts = products.filter(
    (p) =>
      p.occasion?.toLowerCase().includes("bridal") ||
      p.category_slug === "bridal-jewellery" ||
      p.category_slug === "necklaces-mala"
  );

  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-16 border-b border-[#D4AF37]/50">
        <div className="mx-auto max-w-7xl px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
              Vyshakh Bridal Atelier
            </p>
            <h1 className="font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
              For a Moment That Lasts Forever.
            </h1>
            <p className="text-sm sm:text-base text-[#F2DDC3]/90 leading-relaxed">
              Curated Kerala bridal ensembles crafted in 22K gold—from temple chokers and layered malas to matching bridal bangles and anklets.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/contact?type=bridal_consultation"
                className="bg-[#D4AF37] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#38090D] hover:bg-[#F2DDC3]"
              >
                Book a Bridal Consultation
              </Link>
              <Link
                href="/custom-design"
                className="border border-[#D4AF37] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#F2DDC3] hover:bg-[#D4AF37] hover:text-[#38090D]"
              >
                Request Custom Bridal Set
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 relative aspect-[4/3] w-full overflow-hidden border border-[#D4AF37]/50">
            <Image
              src="/images/hero-kerala-bridal.jpg"
              alt="Kerala Bridal Gold Jewellery on Burgundy Silk"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#650D16] mb-8">
          Featured Bridal &amp; Ceremonial Pieces
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bridalProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              whatsappNumber={settings.whatsapp_number}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
