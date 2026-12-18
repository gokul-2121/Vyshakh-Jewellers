"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2, X } from "lucide-react";
import { useStore } from "./StoreProvider";

export function WishlistDrawer() {
  const { wishlist, wishlistOpen, setWishlistOpen, allProducts, toggleWishlist, locale } =
    useStore();

  if (!wishlistOpen) return null;

  const items = allProducts.filter((p) => wishlist.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#291811]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Your Wishlist"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#FFF8EF] border-l border-[#A67C32]/40 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#A67C32]/30 bg-[#650D16] px-5 py-4 text-[#F2DDC3]">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold">
              Saved Jewellery ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            className="p-1 hover:text-[#D4AF37]"
            aria-label="Close Wishlist"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Heart className="mx-auto h-10 w-10 text-[#A67C32]/50" />
              <p className="text-sm text-[#291811]/75">
                Your wishlist is currently empty. Save your favourite ornaments without needing an account.
              </p>
              <Link
                href="/collections"
                onClick={() => setWishlistOpen(false)}
                className="inline-block border border-[#650D16] bg-[#650D16] px-5 py-2.5 text-xs uppercase tracking-widest text-[#FFF8EF] hover:bg-[#38090D]"
              >
                Explore Collections
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 border border-[#A67C32]/30 bg-[#F2DDC3]/30 p-3"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden border border-[#A67C32]/30">
                  <Image
                    src={item.images[0]?.image_url || "/images/product-necklaces.jpg"}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setWishlistOpen(false)}
                    className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[#650D16] hover:underline block truncate"
                  >
                    {locale === "ml" && item.name_ml ? item.name_ml : item.name}
                  </Link>
                  <p className="text-xs text-[#291811]/75">
                    {item.product_code} • {item.purity}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setWishlistOpen(false)}
                      className="text-xs uppercase tracking-wider text-[#650D16] font-medium hover:underline"
                    >
                      Enquire
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(item.id)}
                      className="text-[#291811]/60 hover:text-[#650D16] p-1"
                      aria-label={`Remove ${item.name} from wishlist`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
