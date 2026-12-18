"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Menu,
  Phone,
  Search,
  X,
  Globe,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useStore } from "./StoreProvider";
import type { BusinessSettings, Category, Collection } from "@/lib/types";
import type { CentralPublishedRateBundle } from "@/lib/rates/types";

interface HeaderProps {
  rateBundle: CentralPublishedRateBundle;
  settings: BusinessSettings;
  categories: Category[];
  collections: Collection[];
}

export function Header({ rateBundle, settings, categories, collections }: HeaderProps) {
  const pathname = usePathname();
  const {
    locale,
    setLocale,
    t,
    wishlist,
    setWishlistOpen,
    setSearchOpen,
  } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: t.nav.home },
    { href: "/collections", label: t.nav.collections, hasMega: true },
    { href: "/bridal", label: t.nav.bridal },
    { href: "/services", label: t.nav.services },
    { href: "/gold-rates", label: t.nav.goldRate },
    { href: "/heritage", label: t.nav.heritage },
    { href: "/contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Announcement Bar */}
      <div className="bg-[#38090D] text-[#F2DDC3] border-b border-[#A67C32]/30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs">
          <div className="flex items-center gap-x-3 sm:gap-x-4 overflow-x-auto whitespace-nowrap">
            <Link
              href="/gold-rates"
              className="inline-flex items-center gap-1 hover:text-[#D4AF37] transition-colors"
            >
              <span className="text-[#D4AF37] font-medium">
                {rateBundle.isStale && rateBundle.latestDate
                  ? `22K (${rateBundle.latestDate})`
                  : t.announcement.gold22k}:
              </span>
              <span className="font-semibold text-[#FFF8EF]">
                {rateBundle.gold22k
                  ? `₹${Number(rateBundle.gold22k.price_per_gram).toLocaleString("en-IN")}`
                  : "Enquire"}
              </span>
            </Link>
            <span className="text-[#A67C32]/60">|</span>
            <Link
              href="/gold-rates"
              className="inline-flex items-center gap-1 hover:text-[#D4AF37] transition-colors"
            >
              <span className="text-[#D4AF37] font-medium">
                <span className="hidden sm:inline">{t.announcement.sovereign}</span>
                <span className="sm:hidden">8g</span>:
              </span>
              <span className="font-semibold text-[#FFF8EF]">
                {rateBundle.gold22k?.price_per_sovereign
                  ? `₹${Number(rateBundle.gold22k.price_per_sovereign).toLocaleString("en-IN")}`
                  : "Enquire"}
              </span>
            </Link>
            <span className="hidden md:inline text-[#A67C32]/60">|</span>
            <Link
              href="/gold-rates"
              className="hidden md:inline-flex items-center gap-1.5 hover:text-[#D4AF37] transition-colors"
            >
              <span className="text-[#D4AF37] font-medium">{t.announcement.silver}:</span>
              <span className="font-semibold text-[#FFF8EF]">
                {rateBundle.silver999
                  ? `₹${Number(rateBundle.silver999.price_per_gram).toLocaleString("en-IN")}`
                  : "Enquire"}
              </span>
            </Link>
            {rateBundle.isStale && (
              <Link
                href="/contact"
                className="hidden sm:inline-block rounded border border-[#D4AF37]/40 bg-[#650D16] px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-[#F2DDC3] hover:border-[#D4AF37]"
              >
                {rateBundle.latestDate ? "Last Verified Rate" : "Contact Store"}
              </Link>
            )}
          </div>

          <div className="flex shrink-0 items-center">
            <a
              href={`tel:${settings.mobile.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1 text-[#F2DDC3] hover:text-[#D4AF37] transition-colors"
              aria-label={`Call ${settings.mobile}`}
            >
              <Phone className="h-3 w-3 text-[#D4AF37]" />
              <span className="hidden sm:inline">{settings.mobile}</span>
              <span className="sm:hidden">Call</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div
        className="relative bg-[#FFF8EF]/95 backdrop-blur-md border-b border-[#A67C32]/30 shadow-xs"
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link href="/" aria-label="Vyshakh Jewellers Home">
            <span className="hidden sm:inline-flex">
              <BrandLogo variant="desktop" />
            </span>
            <span className="inline-flex sm:hidden">
              <BrandLogo variant="mobile" />
            </span>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Main Navigation">
            {navItems.map((item) => {
              const active = pathname === item.href;
              if (item.hasMega) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setMegaOpen(true)}
                  >
                    <Link
                      href={item.href}
                      className={`inline-flex items-center gap-1 text-sm tracking-wide uppercase transition-colors py-2 ${
                        active
                          ? "text-[#650D16] font-semibold border-b-2 border-[#D4AF37]"
                          : "text-[#291811] hover:text-[#650D16]"
                      }`}
                    >
                      {item.label}
                      <ChevronDown className="h-3.5 w-3.5 text-[#A67C32]" />
                    </Link>
                  </div>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm tracking-wide uppercase transition-colors py-2 ${
                    active
                      ? "text-[#650D16] font-semibold border-b-2 border-[#D4AF37]"
                      : "text-[#291811] hover:text-[#650D16]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "ml" : "en")}
              className="inline-flex items-center gap-1 border border-[#A67C32]/40 bg-[#F2DDC3]/50 px-2.5 py-1.5 text-xs font-medium text-[#291811] hover:border-[#650D16] hover:text-[#650D16] transition-colors"
              aria-label="Switch Language"
              title="Switch English / Malayalam"
            >
              <Globe className="h-3.5 w-3.5 text-[#650D16]" />
              <span>{locale === "en" ? "മലയാളം" : "EN"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 text-[#291811] hover:text-[#650D16] transition-colors"
              aria-label={t.nav.search}
            >
              <Search className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              className="relative p-2 text-[#291811] hover:text-[#650D16] transition-colors"
              aria-label={t.nav.wishlist}
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#650D16] text-[10px] font-semibold text-[#FFF8EF]">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-[#650D16]"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Premium Collection Mega Menu */}
        {megaOpen && (
          <div className="hidden lg:block absolute left-0 right-0 top-full border-b border-[#A67C32]/40 bg-[#FFF8EF] shadow-xl">
            <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-6 py-8">
              <div className="col-span-4 border-r border-[#A67C32]/20 pr-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C32] mb-4">
                  Jewellery Categories
                </p>
                <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/collections?category=${cat.slug}`}
                      onClick={() => setMegaOpen(false)}
                      className="text-sm text-[#291811] hover:text-[#650D16] hover:translate-x-0.5 transition-all"
                    >
                      {locale === "ml" && cat.name_ml ? cat.name_ml : cat.name}
                    </Link>
                  ))}
                </div>
                <div className="mt-6 pt-4 border-t border-[#A67C32]/20 flex gap-4 text-xs uppercase tracking-wider">
                  <Link
                    href="/calculator"
                    onClick={() => setMegaOpen(false)}
                    className="text-[#650D16] font-medium hover:underline"
                  >
                    {t.nav.calculator}
                  </Link>
                  <Link
                    href="/repair-tracking"
                    onClick={() => setMegaOpen(false)}
                    className="text-[#650D16] font-medium hover:underline"
                  >
                    {t.nav.repairTrack}
                  </Link>
                </div>
              </div>

              <div className="col-span-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C32] mb-4">
                  Signature Collections
                </p>
                <div className="grid grid-cols-3 gap-4">
                  {collections.slice(0, 3).map((col) => (
                    <Link
                      key={col.id}
                      href={`/collections?collection=${col.slug}`}
                      onClick={() => setMegaOpen(false)}
                      className="group block border border-[#A67C32]/30 bg-[#F2DDC3]/35 overflow-hidden hover:border-[#D4AF37] transition-colors"
                    >
                      <div className="relative h-32 w-full overflow-hidden">
                        <Image
                          src={col.banner_image_url || "/images/hero-kerala-bridal.jpg"}
                          alt={col.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="240px"
                        />
                      </div>
                      <div className="p-3">
                        <p className="font-[family-name:var(--font-cormorant)] text-base font-semibold text-[#650D16]">
                          {locale === "ml" && col.name_ml ? col.name_ml : col.name}
                        </p>
                        <p className="text-xs text-[#291811]/75 mt-0.5 line-clamp-1">
                          {col.subtitle}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden max-h-[80vh] overflow-y-auto border-t border-[#A67C32]/30 bg-[#FFF8EF] px-4 py-4">
            <nav className="flex flex-col" aria-label="Mobile Navigation">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`min-h-[44px] flex items-center text-sm uppercase tracking-wider border-b border-[#A67C32]/15 ${
                    pathname === item.href
                      ? "text-[#650D16] font-semibold"
                      : "text-[#291811]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/calculator"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center text-sm uppercase tracking-wider border-b border-[#A67C32]/15 text-[#291811]"
              >
                {t.nav.calculator}
              </Link>
              <Link
                href="/repair-tracking"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center text-sm uppercase tracking-wider border-b border-[#A67C32]/15 text-[#291811]"
              >
                {t.nav.repairTrack}
              </Link>
              <Link
                href="/custom-design"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center text-sm uppercase tracking-wider border-b border-[#A67C32]/15 text-[#291811]"
              >
                Custom Jewellery Design
              </Link>
              <Link
                href="/old-gold-exchange"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center text-sm uppercase tracking-wider text-[#291811]"
              >
                Old Gold Exchange
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
