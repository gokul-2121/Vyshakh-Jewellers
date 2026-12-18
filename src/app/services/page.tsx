import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getBusinessSettings } from "@/lib/data";
import { JEWELLERY_SERVICES } from "@/lib/constants";
import { ServiceBookingForm } from "@/components/ServiceBookingForm";

export const metadata: Metadata = {
  title: "Jewellery Repair, Restoration & Custom Services",
  description:
    "In-house jewellery soldering, polishing, buffing, ring & bangle resizing, stone setting, custom jewellery design, and old gold exchange in Thiruvalla, Kerala.",
  alternates: { canonical: "/services" },
};

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Consultation",
    desc: "Bring your ornament to our Thiruvalla showroom for a careful physical evaluation and discussion of options.",
  },
  {
    step: "02",
    title: "Cost & Timeline Estimation",
    desc: "Receive a clear, transparent cost and timeline estimate before any work begins—no hidden charges.",
  },
  {
    step: "03",
    title: "Craftsmanship",
    desc: "Our in-house master goldsmiths perform the repair or restoration using purity-matched materials.",
  },
  {
    step: "04",
    title: "Quality Inspection",
    desc: "Every piece undergoes strict weight, strength, and finish inspection prior to handover.",
  },
];

export default async function ServicesPage() {
  const settings = await getBusinessSettings();

  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-14 border-b border-[#D4AF37]/40">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
            In-House Master Craftsmen
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
            Jewellery Services &amp; Restoration
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-sm text-[#F2DDC3]/85">
            Precision soldering, polishing, resizing, stone setting, heritage restoration, custom manufacturing, and old gold exchange assessment under one roof.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link
              href="/repair-tracking"
              className="border border-[#D4AF37] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#F2DDC3] hover:bg-[#D4AF37] hover:text-[#38090D]"
            >
              Track Existing Repair
            </Link>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {JEWELLERY_SERVICES.map((srv) => (
            <Link
              key={srv.slug}
              href={`/services/${srv.slug}`}
              className="group border border-[#A67C32]/35 bg-[#FFF8EF] p-6 flex flex-col justify-between hover:border-[#650D16] transition-colors"
            >
              <div>
                <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16] group-hover:text-[#38090D]">
                  {srv.title}
                </h2>
                <p className="mt-2 text-sm text-[#291811]/80 leading-relaxed">
                  {srv.summary}
                </p>
              </div>
              <span className="mt-5 text-xs font-semibold uppercase tracking-widest text-[#A67C32] group-hover:text-[#650D16]">
                View Service Details →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4-Step Process */}
      <section className="bg-[#F2DDC3]/45 border-y border-[#A67C32]/25 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
              Transparent Care
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
              Our Four-Step Service Process
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((p) => (
              <div
                key={p.step}
                className="border border-[#A67C32]/35 bg-[#FFF8EF] p-6 space-y-2"
              >
                <span className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#D4AF37]">
                  {p.step}
                </span>
                <h3 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#650D16]">
                  {p.title}
                </h3>
                <p className="text-xs text-[#291811]/80 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Form */}
      <section id="book-repair" className="mx-auto max-w-7xl px-4 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#A67C32]/40">
            <Image
              src="/images/craftsmanship-workshop.jpg"
              alt="Vyshakh Jewellers In-House Repair Workshop"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
          <div className="border border-[#A67C32]/35 bg-[#F2DDC3]/35 p-5 space-y-2 text-sm">
            <h3 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              Workshop Standards
            </h3>
            <p className="text-xs text-[#291811]/80 leading-relaxed">
              Every ornament entrusted to Vyshakh Jewellers is weighed, documented, and assigned a unique repair reference so you can track its progress securely online.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ServiceBookingForm whatsappNumber={settings.whatsapp_number} />
        </div>
      </section>
    </div>
  );
}
