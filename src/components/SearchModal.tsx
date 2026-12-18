"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { useStore } from "./StoreProvider";

export function SearchModal() {
  const { searchOpen, setSearchOpen, allProducts, locale } = useStore();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allProducts.slice(0, 6);
    return allProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.name_ml && p.name_ml.toLowerCase().includes(q)) ||
        p.product_code.toLowerCase().includes(q) ||
        p.metal_type.toLowerCase().includes(q) ||
        (p.category_name && p.category_name.toLowerCase().includes(q))
    );
  }, [query, allProducts]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#291811]/70 backdrop-blur-xs pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Jewellery"
    >
      <div className="w-full max-w-2xl border border-[#D4AF37]/50 bg-[#FFF8EF] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[#A67C32]/30 px-4 py-3">
          <Search className="h-5 w-5 text-[#650D16]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ornament name, code (e.g. VJ-G-001), gold, silver..."
            className="w-full bg-transparent text-sm text-[#291811] placeholder:text-[#291811]/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1 text-[#291811] hover:text-[#650D16]"
            aria-label="Close Search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#A67C32]/15 p-2">
          {results.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#291811]/70">
              No matching ornaments found. Try searching for &ldquo;Mala&rdquo;, &ldquo;Bangle&rdquo;, or &ldquo;Silver&rdquo;.
            </p>
          ) : (
            results.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                onClick={() => setSearchOpen(false)}
                className="flex items-center gap-4 p-3 hover:bg-[#F2DDC3]/50 transition-colors"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-[#A67C32]/30 bg-[#F2DDC3]">
                  <Image
                    src={product.images[0]?.image_url || "/images/product-necklaces.jpg"}
                    alt={product.name}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-[family-name:var(--font-cormorant)] text-base font-semibold text-[#650D16] truncate">
                    {locale === "ml" && product.name_ml ? product.name_ml : product.name}
                  </p>
                  <p className="text-xs text-[#291811]/70">
                    {product.product_code} • {product.purity} •{" "}
                    {product.approx_weight_grams ? `~${product.approx_weight_grams}g` : "Weight on enquiry"}
                  </p>
                </div>
                <span className="text-xs uppercase tracking-wider text-[#A67C32] font-medium">
                  View
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
