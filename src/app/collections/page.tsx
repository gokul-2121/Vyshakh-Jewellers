import type { Metadata } from "next";
import {
  getBusinessSettings,
  getCategories,
  getPublishedProducts,
} from "@/lib/data";
import { CollectionsClient } from "@/components/CollectionsClient";

export const metadata: Metadata = {
  title: "Collections | Gold & Silver Jewellery",
  description:
    "Explore handcrafted 22K gold rings, Kerala malas, bridal chokers, bangles, bracelets, anklets, and pure silver jewellery at Vyshakh Jewellers, Thiruvalla.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; collection?: string }>;
}) {
  const params = await searchParams;
  const [products, categories, settings] = await Promise.all([
    getPublishedProducts(),
    getCategories(),
    getBusinessSettings(),
  ]);

  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-14 border-b border-[#D4AF37]/40">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
            Vyshakh Digital Showroom
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
            Our Jewellery Collections
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-sm text-[#F2DDC3]/85">
            Traditional Kerala gold artistry and pure silver craftsmanship. Enquire directly on WhatsApp or book a private showroom viewing in Thiruvalla.
          </p>
        </div>
      </section>

      <CollectionsClient
        products={products}
        categories={categories}
        whatsappNumber={settings.whatsapp_number}
        initialCategory={params.category || "all"}
      />
    </div>
  );
}
