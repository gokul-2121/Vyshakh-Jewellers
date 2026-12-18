"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { useStore } from "./StoreProvider";
import type { Category, Product } from "@/lib/types";

interface CollectionsClientProps {
  products: Product[];
  categories: Category[];
  whatsappNumber: string;
  initialCategory?: string;
}

const ITEMS_PER_PAGE = 8;

export function CollectionsClient({
  products,
  categories,
  whatsappNumber,
  initialCategory = "all",
}: CollectionsClientProps) {
  const { recentlyViewed } = useStore();
  const [search, setSearch] = useState("");
  const [metalFilter, setMetalFilter] = useState<"all" | "gold" | "silver">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory);
  const [purityFilter, setPurityFilter] = useState<string>("all");
  const [weightFilter, setWeightFilter] = useState<string>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("featured");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = [...products];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.product_code.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (metalFilter !== "all") {
      list = list.filter((p) => p.metal_type === metalFilter);
    }
    if (categoryFilter !== "all") {
      list = list.filter((p) => p.category_slug === categoryFilter);
    }
    if (purityFilter !== "all") {
      list = list.filter((p) => p.purity.includes(purityFilter));
    }
    if (weightFilter !== "all") {
      list = list.filter((p) => {
        const w = p.approx_weight_grams ?? 0;
        if (weightFilter === "under-10") return w > 0 && w < 10;
        if (weightFilter === "10-25") return w >= 10 && w <= 25;
        if (weightFilter === "25-plus") return w > 25;
        return true;
      });
    }
    if (availabilityFilter !== "all") {
      list = list.filter((p) => p.availability_status === availabilityFilter);
    }

    if (sortBy === "weight-asc") {
      list.sort((a, b) => (a.approx_weight_grams ?? 999) - (b.approx_weight_grams ?? 999));
    } else if (sortBy === "weight-desc") {
      list.sort((a, b) => (b.approx_weight_grams ?? 0) - (a.approx_weight_grams ?? 0));
    } else if (sortBy === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [
    products,
    search,
    metalFilter,
    categoryFilter,
    purityFilter,
    weightFilter,
    availabilityFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, products]
  );

  const resetFilters = () => {
    setSearch("");
    setMetalFilter("all");
    setCategoryFilter("all");
    setPurityFilter("all");
    setWeightFilter("all");
    setAvailabilityFilter("all");
    setSortBy("featured");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {/* Filter & Search Bar */}
      <div className="border border-[#A67C32]/35 bg-[#F2DDC3]/35 p-5 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A67C32]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search jewellery by name, code, or craft..."
              className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] pl-9 pr-4 py-2.5 text-sm text-[#291811] focus:border-[#650D16] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["all", "gold", "silver"] as const).map((metal) => (
              <button
                key={metal}
                type="button"
                onClick={() => {
                  setMetalFilter(metal);
                  setPage(1);
                }}
                className={`min-h-[44px] px-4 py-2 text-xs font-semibold uppercase tracking-widest border transition-colors ${
                  metalFilter === metal
                    ? "bg-[#650D16] text-[#FFF8EF] border-[#650D16]"
                    : "bg-[#FFF8EF] text-[#291811] border-[#A67C32]/40 hover:border-[#650D16]"
                }`}
              >
                {metal === "all" ? "All Metals" : metal}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2 border-t border-[#A67C32]/20">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-xs text-[#291811]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={purityFilter}
            onChange={(e) => {
              setPurityFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by purity"
            className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-xs text-[#291811]"
          >
            <option value="all">All Purities</option>
            <option value="22K">22K (916)</option>
            <option value="925">925 Sterling Silver</option>
            <option value="18K">18K Gold</option>
          </select>

          <select
            value={weightFilter}
            onChange={(e) => {
              setWeightFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by weight"
            className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-xs text-[#291811]"
          >
            <option value="all">All Weights</option>
            <option value="under-10">Under 10g</option>
            <option value="10-25">10g – 25g</option>
            <option value="25-plus">Above 25g</option>
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => {
              setAvailabilityFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by availability"
            className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-xs text-[#291811]"
          >
            <option value="all">Any Availability</option>
            <option value="in_stock">In Stock</option>
            <option value="made_to_order">Made to Order</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-xs text-[#291811]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="weight-asc">Weight: Low to High</option>
            <option value="weight-desc">Weight: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-[#291811]/75">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#650D16]" />
            Showing {filtered.length} ornaments
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-[#650D16] hover:underline"
          >
            <X className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {paginated.length === 0 ? (
        <div className="border border-[#A67C32]/30 bg-[#FFF8EF] py-16 text-center space-y-3">
          <p className="font-[family-name:var(--font-cormorant)] text-2xl text-[#650D16]">
            No ornaments match your selected filters
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="border border-[#650D16] bg-[#650D16] px-6 py-2.5 text-xs uppercase tracking-widest text-[#FFF8EF]"
          >
            View All Jewellery
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {paginated.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              whatsappNumber={whatsappNumber}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, idx) => {
            const pNum = idx + 1;
            return (
              <button
                key={pNum}
                type="button"
                onClick={() => setPage(pNum)}
                className={`h-9 w-9 border text-xs font-semibold ${
                  page === pNum
                    ? "bg-[#650D16] text-[#FFF8EF] border-[#650D16]"
                    : "bg-[#FFF8EF] text-[#291811] border-[#A67C32]/40 hover:border-[#650D16]"
                }`}
              >
                {pNum}
              </button>
            );
          })}
        </div>
      )}

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#A67C32]/30">
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl sm:text-3xl font-semibold text-[#650D16] mb-6">
            Recently Viewed Ornaments
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentProducts.map((p) => (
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
