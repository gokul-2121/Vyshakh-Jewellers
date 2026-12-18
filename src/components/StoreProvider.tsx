"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DICTIONARY } from "@/lib/i18n";
import type { Locale, Product } from "@/lib/types";

interface StoreContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: (typeof DICTIONARY)["en"];
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recentlyViewed: string[];
  addRecentlyViewed: (productId: string) => void;
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  allProducts: Product[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  children,
  initialProducts = [],
}: {
  children: React.ReactNode;
  initialProducts?: Product[];
}) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem("vj_locale");
      if (savedLocale === "en" || savedLocale === "ml") {
        setLocaleState(savedLocale);
      }
      const savedWish = localStorage.getItem("vj_wishlist");
      if (savedWish) setWishlist(JSON.parse(savedWish));
      const savedRecent = localStorage.getItem("vj_recent");
      if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    try {
      localStorage.setItem("vj_locale", loc);
      document.documentElement.lang = loc;
    } catch {
      // Ignore
    }
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem("vj_wishlist", JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const addRecentlyViewed = (productId: string) => {
    setRecentlyViewed((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 8);
      try {
        localStorage.setItem("vj_recent", JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  return (
    <StoreContext.Provider
      value={{
        locale,
        setLocale,
        t: DICTIONARY[locale],
        wishlist,
        toggleWishlist,
        isWishlisted,
        recentlyViewed,
        addRecentlyViewed,
        wishlistOpen,
        setWishlistOpen,
        searchOpen,
        setSearchOpen,
        allProducts: initialProducts,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
