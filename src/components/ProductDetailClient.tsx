"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Heart,
  MessageCircle,
  ShieldCheck,
  ZoomIn,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";
import { buildWhatsAppUrl } from "@/lib/security";
import type { Product } from "@/lib/types";
import type { CentralPublishedRateBundle } from "@/lib/rates/types";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
  rateBundle: CentralPublishedRateBundle;
  whatsappNumber: string;
}

export function ProductDetailClient({
  product,
  related,
  rateBundle,
  whatsappNumber,
}: ProductDetailClientProps) {
  const { addRecentlyViewed, isWishlisted, toggleWishlist, locale } = useStore();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // Enquiry form state
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    addRecentlyViewed(product.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            product_id: product.id,
            image_url: "/images/product-necklaces.jpg",
            alt_text: product.name,
            is_primary: true,
            display_order: 1,
          },
        ];

  const activeImage = images[selectedIdx] || images[0];
  const wishlisted = isWishlisted(product.id);

  const productUrl = `https://www.vyshakhjewellers.com/products/${product.slug}`;
  const waMessage = `Hello Vyshakh Jewellers, I would like to enquire about:\n• Product: ${product.name}\n• Code: ${product.product_code}\n• URL: ${productUrl}`;
  const waLink = buildWhatsAppUrl(whatsappNumber, waMessage);

  // Indicative metal value if weight is known & published rate exists
  const unitRate =
    product.metal_type === "silver"
      ? rateBundle.silver999?.price_per_gram ?? null
      : product.purity.includes("24")
      ? rateBundle.gold24k?.price_per_gram ?? null
      : product.purity.includes("18")
      ? rateBundle.gold18k?.price_per_gram ?? null
      : rateBundle.gold22k?.price_per_gram ?? null;

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/enquiries/product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id.startsWith("prod-") ? null : product.id,
          product_code: product.product_code,
          product_name: product.name,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          preferred_contact: "whatsapp",
          message:
            message ||
            `Enquiry for ${product.name} (${product.product_code})`,
          consent_given: consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({
          type: "error",
          text: data.error || "Unable to submit enquiry. Please try again.",
        });
      } else {
        setStatusMsg({
          type: "success",
          text: "Your enquiry has been received. Our Thiruvalla showroom team will contact you shortly.",
        });
        setCustomerName("");
        setCustomerPhone("");
        setCustomerEmail("");
        setMessage("");
      }
    } catch {
      setStatusMsg({
        type: "error",
        text: "Network error. Please use the WhatsApp button above for immediate assistance.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#291811]/70 flex items-center gap-2">
        <Link href="/" className="hover:text-[#650D16]">Home</Link>
        <span>/</span>
        <Link href="/collections" className="hover:text-[#650D16]">Collections</Link>
        <span>/</span>
        <span className="text-[#650D16] font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Image Gallery with Zoom */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className="relative aspect-square w-full overflow-hidden border border-[#A67C32]/40 bg-[#F2DDC3]/40 cursor-zoom-in touch-pan-y"
            onClick={() => setZoomed(!zoomed)}
            onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStartX === null || images.length <= 1) return;
              const delta = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
              if (Math.abs(delta) > 40) {
                setSelectedIdx((prev) =>
                  delta < 0
                    ? (prev + 1) % images.length
                    : (prev - 1 + images.length) % images.length
                );
              }
              setTouchStartX(null);
            }}
          >
            <Image
              src={activeImage.image_url}
              alt={activeImage.alt_text}
              fill
              priority
              className={`object-cover transition-transform duration-500 ${
                zoomed ? "scale-150 cursor-zoom-out" : "scale-100"
              }`}
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-[#FFF8EF]/90 px-2.5 py-1 text-[11px] text-[#650D16] border border-[#A67C32]/30">
              <ZoomIn className="h-3.5 w-3.5" />
              {zoomed ? "Click to Reset" : "Click to Zoom"}
            </span>
          </div>

          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  className={`relative h-20 w-20 border overflow-hidden ${
                    selectedIdx === i ? "border-[#650D16] ring-1 ring-[#D4AF37]" : "border-[#A67C32]/30"
                  }`}
                >
                  <Image
                    src={img.image_url}
                    alt={img.alt_text}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Specifications & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#A67C32]">
              {product.category_name || product.metal_type} • Code: {product.product_code}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-semibold text-[#650D16]">
              {locale === "ml" && product.name_ml ? product.name_ml : product.name}
            </h1>
            <p className="mt-3 text-base text-[#291811]/85 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Pricing Box */}
          <div className="border border-[#A67C32]/40 bg-[#F2DDC3]/35 p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-[#291811]/75">
                Pricing Status
              </span>
              <span className="font-[family-name:var(--font-cormorant)] text-2xl font-bold text-[#650D16]">
                {product.price_visible && product.confirmed_price
                  ? `₹${Number(product.confirmed_price).toLocaleString("en-IN")}`
                  : "Enquire for Price"}
              </span>
            </div>
            {product.price_visible && product.approx_weight_grams && unitRate !== null && (
              <p className="text-xs text-[#291811]/75">
                Reference metal rate ({rateBundle.latestDate}): ₹{unitRate.toLocaleString("en-IN")}/g ×{" "}
                {product.approx_weight_grams}g + making charges &amp; applicable GST. Final billing requires in-store confirmation.
              </p>
            )}
            {product.is_demo && (
              <p className="text-[11px] text-[#650D16]/80">
                Showroom catalogue reference — final weight and live pricing confirmed in person.
              </p>
            )}
          </div>

          {/* Specifications Table */}
          <div className="border border-[#A67C32]/30 divide-y divide-[#A67C32]/20 text-sm">
            <div className="grid grid-cols-2 px-4 py-2.5">
              <span className="text-[#291811]/70">Metal &amp; Purity</span>
              <span className="font-medium text-[#291811] capitalize">
                {product.metal_type} • {product.purity}
              </span>
            </div>
            <div className="grid grid-cols-2 px-4 py-2.5">
              <span className="text-[#291811]/70">Approximate Weight</span>
              <span className="font-medium text-[#291811]">
                {product.approx_weight_grams
                  ? `${product.approx_weight_grams} grams`
                  : "Confirmed on enquiry"}
              </span>
            </div>
            <div className="grid grid-cols-2 px-4 py-2.5">
              <span className="text-[#291811]/70">Size / Fit</span>
              <span className="font-medium text-[#291811]">
                {product.size_info || "Customisable in-house"}
              </span>
            </div>
            <div className="grid grid-cols-2 px-4 py-2.5">
              <span className="text-[#291811]/70">Availability</span>
              <span className="font-medium text-[#650D16] capitalize">
                {product.availability_status.replaceAll("_", " ")}
              </span>
            </div>
            {product.hallmark_verified && (
              <div className="grid grid-cols-2 px-4 py-2.5">
                <span className="text-[#291811]/70">Hallmark</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#650D16]">
                  <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
                  {product.hallmark_details || "Verified"}
                </span>
              </div>
            )}
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-3">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 bg-[#650D16] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF8EF] hover:bg-[#38090D] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
              <span>WhatsApp Product Enquiry</span>
            </a>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`inline-flex items-center justify-center gap-2 border px-5 py-3.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                wishlisted
                  ? "border-[#650D16] bg-[#F2DDC3] text-[#650D16]"
                  : "border-[#A67C32]/50 text-[#291811] hover:border-[#650D16]"
              }`}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-current text-[#650D16]" : ""}`} />
              <span>{wishlisted ? "Saved" : "Save"}</span>
            </button>
          </div>

          {/* Direct Product Enquiry / Book Store Visit Form */}
          <form
            onSubmit={handleEnquirySubmit}
            className="border border-[#A67C32]/35 bg-[#F2DDC3]/25 p-5 space-y-4"
          >
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              Request Store Visit or Price Quote
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Full Name *"
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
              />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Mobile / WhatsApp Number *"
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
              />
            </div>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Email Address (Optional)"
              className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
            />
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Preferred visit date, custom weight/size request, or question..."
              className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
            />
            <label className="flex items-start gap-2 text-xs text-[#291811]/80">
              <input
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#650D16]"
              />
              <span>
                I consent to Vyshakh Jewellers contacting me regarding this ornament in accordance with the{" "}
                <Link href="/privacy" className="underline text-[#650D16]">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {statusMsg && (
              <div
                className={`p-3 text-xs flex items-center gap-2 ${
                  statusMsg.type === "success"
                    ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                    : "bg-red-50 text-red-900 border border-red-200"
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMsg.text}</span>
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full border border-[#650D16] bg-[#650D16] py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D] disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Send Product Enquiry"}
            </button>
          </form>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#A67C32]/30">
          <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#650D16] mb-6">
            Complementary Ornaments
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                whatsappNumber={whatsappNumber}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
