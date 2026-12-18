import type { Metadata } from "next";
import Image from "next/image";
import { CustomDesignForm } from "@/components/CustomDesignForm";

export const metadata: Metadata = {
  title: "Custom Jewellery Design in Kerala",
  description:
    "Commission bespoke 22K gold and silver jewellery crafted by master goldsmiths at Vyshakh Jewellers, Thiruvalla.",
  alternates: { canonical: "/custom-design" },
};

export default function CustomDesignPage() {
  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-14 border-b border-[#D4AF37]/40">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
            Bespoke Atelier
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
            Custom Jewellery Design
          </h1>
          <p className="mt-3 text-sm text-[#F2DDC3]/85">
            Collaborate with our in-house master goldsmiths to bring your heirloom or bridal vision to life.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#A67C32]/40">
            <Image
              src="/images/craftsmanship-workshop.jpg"
              alt="Custom gold jewellery crafting at Vyshakh Jewellers"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
          <div className="border border-[#A67C32]/35 bg-[#F2DDC3]/35 p-6 space-y-3 text-sm text-[#291811]/85">
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              From Sketch to Heirloom
            </h2>
            <p>
              Whether you are reimagining family gold or commissioning a bridal choker from scratch, we guide you through metal purity, weight estimation, stone selection, and craftsmanship timelines.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <CustomDesignForm />
        </div>
      </section>
    </div>
  );
}
