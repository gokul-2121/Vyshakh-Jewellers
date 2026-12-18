import React from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import type { BusinessSettings } from "@/lib/types";

export function Footer({ settings }: { settings: BusinessSettings }) {
  return (
    <footer className="bg-[#38090D] text-[#F2DDC3] border-t-2 border-[#D4AF37]/60">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo variant="footer" />
            <p className="font-[family-name:var(--font-cormorant)] text-lg italic text-[#D4AF37]">
              &ldquo;{settings.primary_tagline}&rdquo;
            </p>
            <p className="text-sm text-[#F2DDC3]/80 leading-relaxed">
              {settings.secondary_tagline} Traditional and contemporary gold &amp; silver jewellery, custom design, and in-house restoration in Thiruvalla.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-[family-name:var(--font-cinzel)] text-sm uppercase tracking-[0.2em] text-[#D4AF37] mb-4">
              Showroom
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F2DDC3]/85">
              <li><Link href="/collections" className="hover:text-[#D4AF37]">All Collections</Link></li>
              <li><Link href="/bridal" className="hover:text-[#D4AF37]">Bridal Experience</Link></li>
              <li><Link href="/gold-rates" className="hover:text-[#D4AF37]">Gold &amp; Silver Rates</Link></li>
              <li><Link href="/calculator" className="hover:text-[#D4AF37]">Jewellery Price Calculator</Link></li>
              <li><Link href="/heritage" className="hover:text-[#D4AF37]">Our Heritage</Link></li>
              <li><Link href="/contact" className="hover:text-[#D4AF37]">Contact &amp; Directions</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-[family-name:var(--font-cinzel)] text-sm uppercase tracking-[0.2em] text-[#D4AF37] mb-4">
              Services &amp; Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F2DDC3]/85">
              <li><Link href="/services" className="hover:text-[#D4AF37]">Repair &amp; Restoration</Link></li>
              <li><Link href="/repair-tracking" className="hover:text-[#D4AF37]">Track Your Repair</Link></li>
              <li><Link href="/custom-design" className="hover:text-[#D4AF37]">Custom Jewellery Design</Link></li>
              <li><Link href="/old-gold-exchange" className="hover:text-[#D4AF37]">Old Gold Exchange</Link></li>
              <li><Link href="/privacy" className="hover:text-[#D4AF37]">Privacy Policy</Link></li>
              <li><Link href="/admin" className="hover:text-[#D4AF37]">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3 text-sm text-[#F2DDC3]/85">
            <h3 className="font-[family-name:var(--font-cinzel)] text-sm uppercase tracking-[0.2em] text-[#D4AF37] mb-4">
              Visit Thiruvalla Showroom
            </h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#D4AF37] shrink-0 mt-1" />
              <p>
                {settings.address_line1}, {settings.address_line2}, {settings.city_state_pin}
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="h-4 w-4 text-[#D4AF37] shrink-0 mt-1" />
              <div>
                <p>Landline: {settings.landline}</p>
                <p>Mobile: {settings.mobile}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-[#D4AF37] shrink-0 mt-1" />
              <a href={`mailto:${settings.email}`} className="hover:text-[#D4AF37]">
                {settings.email}
              </a>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-[#D4AF37] shrink-0 mt-1" />
              <div>
                <p>Mon–Sat: {settings.opening_hours_mon_sat}</p>
                <p className="text-xs text-[#F2DDC3]/70">
                  Sunday: {settings.sunday_hours}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[#A67C32]/30 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F2DDC3]/70">
          <p>© {new Date().getFullYear()} {settings.brand_name}, Thiruvalla. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {settings.facebook_url && (
              <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="hover:text-[#D4AF37]">
                Facebook
              </a>
            )}
            {settings.instagram_url && (
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="hover:text-[#D4AF37]">
                Instagram
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
