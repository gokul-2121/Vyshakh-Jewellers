"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, MessageCircle } from "lucide-react";
import { useStore } from "./StoreProvider";
import { buildWhatsAppUrl } from "@/lib/security";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  whatsappNumber?: string;
}

export function ProductCard({
  product,
  whatsappNumber = "916238907889",
}: ProductCardProps) {
  const { isWishlisted, toggleWishlist, locale, t } = useStore();
  const wishlisted = isWishlisted(product.id);
  const primaryImg =
    product.images?.find((i) => i.is_primary) || product.images?.[0];

  const productUrl = `https://www.vyshakhjewellers.com/products/${product.slug}`;
  const waMsg = `Hello Vyshakh Jewellers, I would like to enquire about ${product.name} (Code: ${product.product_code}). Link: ${productUrl}`;

  return (
    <article className="group flex flex-col border border-[#A67C32]/30 bg-[#FFF8EF] transition-all duration-300 hover:border-[#D4AF37] hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2DDC3]/50">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={primaryImg?.image_url || "/images/product-necklaces.jpg"}
            alt={primaryImg?.alt_text || product.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${
              product.metal_type === "gold"
                ? "bg-[#650D16] text-[#F2DDC3] border border-[#D4AF37]/50"
                : "bg-[#291811] text-[#FFF8EF]"
            }`}
          >
            {product.purity}
          </span>
          {product.is_demo && (
            <span className="bg-[#FFF8EF]/90 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#650D16] border border-[#A67C32]/40">
              Showroom Sample
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 right-3 p-2 border transition-colors ${
            wishlisted
              ? "bg-[#650D16] border-[#D4AF37] text-[#D4AF37]"
              : "bg-[#FFF8EF]/90 border-[#A67C32]/40 text-[#291811] hover:text-[#650D16]"
          }`}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A67C32]">
            {product.category_name || product.metal_type} • {product.product_code}
          </p>
          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-1 font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#650D16] group-hover:text-[#38090D] transition-colors">
              {locale === "ml" && product.name_ml ? product.name_ml : product.name}
            </h3>
          </Link>
          <p className="mt-1 text-xs text-[#291811]/75 line-clamp-2">
            {product.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#A67C32]/20">
          <div className="flex items-center justify-between text-xs mb-3">
            <span className="text-[#291811]/70">
              {product.approx_weight_grams
                ? `Approx. ${product.approx_weight_grams} g`
                : "Custom Weight"}
            </span>
            <span className="font-semibold text-[#650D16]">
              {product.price_visible && product.confirmed_price
                ? `₹${Number(product.confirmed_price).toLocaleString("en-IN")}`
                : t.common.enquireForPrice}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="border border-[#650D16] py-2 text-center text-[11px] font-medium uppercase tracking-wider text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF] transition-colors"
            >
              {t.common.viewDetails}
            </Link>
            <a
              href={buildWhatsAppUrl(whatsappNumber, waMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 bg-[#650D16] py-2 text-[11px] font-medium uppercase tracking-wider text-[#F2DDC3] hover:bg-[#38090D] transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Enquire</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
