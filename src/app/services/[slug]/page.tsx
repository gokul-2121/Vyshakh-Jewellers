import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { getBusinessSettings } from "@/lib/data";
import { JEWELLERY_SERVICES } from "@/lib/constants";
import { ServiceBookingForm } from "@/components/ServiceBookingForm";

export async function generateStaticParams() {
  return JEWELLERY_SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const srv = JEWELLERY_SERVICES.find((s) => s.slug === slug);
  if (!srv) return { title: "Service Not Found" };
  return {
    title: `${srv.title} in Thiruvalla`,
    description: srv.summary,
    alternates: { canonical: `/services/${srv.slug}` },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const srv = JEWELLERY_SERVICES.find((s) => s.slug === slug);
  if (!srv) notFound();

  const settings = await getBusinessSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <nav className="mb-6 text-xs text-[#291811]/70 flex items-center gap-2">
        <Link href="/" className="hover:text-[#650D16]">Home</Link>
        <span>/</span>
        <Link href="/services" className="hover:text-[#650D16]">Services</Link>
        <span>/</span>
        <span className="text-[#650D16] font-medium">{srv.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.25em] text-[#A67C32]">
            Thiruvalla In-House Workshop
          </p>
          <h1 className="font-[family-name:var(--font-cormorant)] text-4xl font-semibold text-[#650D16]">
            {srv.title}
          </h1>
          <p className="text-base text-[#291811]/85 leading-relaxed">
            {srv.details}
          </p>
          <ul className="space-y-2.5 border-t border-[#A67C32]/25 pt-5">
            {srv.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2.5 text-sm text-[#291811]">
                <Check className="h-4 w-4 text-[#650D16] shrink-0" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <ServiceBookingForm
            whatsappNumber={settings.whatsapp_number}
            defaultService={srv.title}
          />
        </div>
      </div>
    </div>
  );
}
