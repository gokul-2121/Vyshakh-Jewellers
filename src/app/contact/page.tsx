import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getBusinessSettings } from "@/lib/data";
import { buildWhatsAppUrl } from "@/lib/security";
import { AppointmentForm } from "@/components/AppointmentForm";

export const metadata: Metadata = {
  title: "Contact & Showroom Directions | Thiruvalla",
  description:
    "Visit Vyshakh Jewellers at Puthenparakkal Building, M C Road, Cross Junction, Thiruvalla, Pathanamthitta, Kerala – 689101. Book an appointment or call +91 469 2604236.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const settings = await getBusinessSettings();
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    "Hello Vyshakh Jewellers, I would like to book a visit to your Thiruvalla showroom."
  );

  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-14 border-b border-[#D4AF37]/40">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
            Cross Junction, Thiruvalla
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
            Visit &amp; Contact Us
          </h1>
          <p className="mt-3 text-sm text-[#F2DDC3]/85">
            Schedule a private bridal consultation, repair assessment, or showroom visit.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-[#A67C32]/40 bg-[#F2DDC3]/35 p-6 space-y-5 text-sm">
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              Showroom Details
            </h2>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#650D16] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#650D16]">{settings.brand_name}</p>
                <p>{settings.address_line1}</p>
                <p>{settings.address_line2}</p>
                <p>{settings.city_state_pin}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-[#650D16] shrink-0 mt-0.5" />
              <div>
                <p>Landline: {settings.landline}</p>
                <p>Mobile: {settings.mobile}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-[#650D16] shrink-0 mt-0.5" />
              <a href={`mailto:${settings.email}`} className="hover:underline">
                {settings.email}
              </a>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-[#650D16] shrink-0 mt-0.5" />
              <div>
                <p>Monday – Saturday: {settings.opening_hours_mon_sat}</p>
                <p className="text-xs text-[#291811]/75">
                  Sunday: {settings.sunday_hours}
                </p>
              </div>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#650D16] py-3 text-xs font-semibold uppercase tracking-widest text-[#FFF8EF] hover:bg-[#38090D]"
            >
              <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div id="map" className="border border-[#A67C32]/40 overflow-hidden h-72">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31524.15432147396!2d76.55547!3d9.38456!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b0627e06c0c7f93%3A0x4e38cb1f8f51fe8a!2sThiruvalla%2C%20Kerala!5e0!3m2!1sen!2sin!4v1704461234567!5m2!1sen!2sin"
              className="h-full w-full"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Vyshakh Jewellers Location Map"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <AppointmentForm defaultType={params.type || "showroom_visit"} />
        </div>
      </section>
    </div>
  );
}
