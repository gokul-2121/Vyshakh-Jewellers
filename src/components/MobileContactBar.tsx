import React from "react";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/security";
import type { BusinessSettings } from "@/lib/types";

export function MobileContactBar({ settings }: { settings: BusinessSettings }) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    "Hello Vyshakh Jewellers, I would like to enquire about your jewellery collections."
  );

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-3 border-t border-[#D4AF37]/50 bg-[#38090D]/95 backdrop-blur-sm text-[#F2DDC3] md:hidden shadow-lg pb-[env(safe-area-inset-bottom)]">
      <a
        href={`tel:${settings.mobile.replace(/\s+/g, "")}`}
        className="flex min-h-[48px] items-center justify-center gap-1.5 py-3 text-xs font-medium active:bg-[#650D16]"
      >
        <Phone className="h-4 w-4 text-[#D4AF37]" />
        <span>Call</span>
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[48px] items-center justify-center gap-1.5 border-x border-[#A67C32]/30 py-3 text-xs font-medium active:bg-[#650D16]"
      >
        <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
        <span>WhatsApp</span>
      </a>
      <a
        href="/contact#map"
        className="flex min-h-[48px] items-center justify-center gap-1.5 py-3 text-xs font-medium active:bg-[#650D16]"
      >
        <MapPin className="h-4 w-4 text-[#D4AF37]" />
        <span>Directions</span>
      </a>
    </div>
  );
}
