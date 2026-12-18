"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AlertTriangle, Info, Phone, RefreshCw } from "lucide-react";
import { formatIstTimestamp } from "@/lib/rates/validator";
import type {
  CentralPublishedRateBundle,
  MetalRateHistoryRecord,
} from "@/lib/rates/types";

const GoldRateChart = dynamic(
  () => import("./GoldRateChart").then((m) => m.GoldRateChart),
  {
    ssr: false,
    loading: () => (
      <div className="border border-[#A67C32]/35 bg-[#FFF8EF] p-6 space-y-4">
        <div className="h-6 w-56 animate-pulse bg-[#F2DDC3]" />
        <div className="h-72 w-full animate-pulse bg-[#F2DDC3]/45" />
      </div>
    ),
  }
);

interface GoldRatesClientProps {
  initialBundle: CentralPublishedRateBundle;
  initialHistory: MetalRateHistoryRecord[];
  storeMobile: string;
}

export function GoldRatesClient({
  initialBundle,
  initialHistory,
  storeMobile,
}: GoldRatesClientProps) {
  const [bundle, setBundle] = useState<CentralPublishedRateBundle>(initialBundle);
  const [history, setHistory] = useState<MetalRateHistoryRecord[]>(initialHistory);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchCachedRates = async () => {
    setRefreshing(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/rates/current", { cache: "no-store" });
      if (!res.ok) throw new Error("Unable to refresh rate feed.");
      const data = await res.json();
      if (data.bundle) setBundle(data.bundle);
      if (Array.isArray(data.history)) setHistory(data.history);
    } catch {
      setErrorMsg(
        "Live refresh unavailable. Showing last verified rate from showroom cache."
      );
    } finally {
      setRefreshing(false);
    }
  };

  // Sync fresh cached rates on mount + 15-minute polling against cached server endpoint
  useEffect(() => {
    const interval = setInterval(() => {
      fetchCachedRates();
    }, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const rateCards = [
    {
      title: "22K Gold (916) — Per Gram",
      val: bundle.gold22k?.price_per_gram ?? null,
      meta: bundle.gold22k,
      emptyNote: "Pending Verified Gold Rate",
    },
    {
      title: "22K Gold (916) — Per Sovereign (8g)",
      val: bundle.gold22k?.price_per_sovereign ?? null,
      meta: bundle.gold22k,
      emptyNote: "Pending Verified Gold Rate",
    },
    {
      title: "24K Pure Gold — Per Gram",
      val: bundle.gold24k?.price_per_gram ?? null,
      meta: bundle.gold24k,
      emptyNote: "Pending Verified Gold Rate",
    },
    {
      title: "18K Gold — Per Gram",
      val: bundle.gold18k?.price_per_gram ?? null,
      meta: bundle.gold18k,
      emptyNote: "Pending Verified Gold Rate",
    },
    {
      title: "Silver (999) — Per Gram",
      val: bundle.silver999?.price_per_gram ?? null,
      meta: bundle.silver999,
      emptyNote: "Enquire at Showroom (Admin Entry)",
    },
    {
      title: "Silver (999) — Per Kilogram",
      val: bundle.silver999?.price_per_kg ?? null,
      meta: bundle.silver999,
      emptyNote: "Enquire at Showroom (Admin Entry)",
    },
  ];

  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-14 border-b border-[#D4AF37]/40">
        <div className="mx-auto max-w-7xl px-4 text-center space-y-2">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
            Thiruvalla Bullion &amp; Retail Desk • Asia/Kolkata (IST)
          </p>
          <h1 className="font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
            {bundle.isStale && bundle.latestDate
              ? `Last Verified Gold & Silver Rates (${bundle.latestDate})`
              : "Today's Gold & Silver Rates"}
          </h1>
          <p className="text-xs text-[#F2DDC3]/85">
            Source: {bundle.sourceSummary}
            {bundle.latestDate ? ` • Rate Date: ${bundle.latestDate}` : ""}
            {bundle.latestPublishedAt
              ? ` • Last Updated: ${formatIstTimestamp(bundle.latestPublishedAt)}`
              : ""}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={fetchCachedRates}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 border border-[#D4AF37]/60 bg-[#38090D]/70 px-3.5 py-1.5 text-[11px] uppercase tracking-wider text-[#F2DDC3] hover:border-[#D4AF37] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>{refreshing ? "Checking Rates..." : "Refresh Cached Rates"}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 space-y-10">
        {(bundle.isStale || errorMsg) && (
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#650D16] bg-[#F2DDC3]/65 p-4 text-xs text-[#650D16]">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#650D16]" />
              <div>
                <p className="font-semibold">Rate Status Notice</p>
                <p className="mt-0.5 text-[#291811]/85">
                  {errorMsg || bundle.staleReason}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href={`tel:${storeMobile.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-1.5 border border-[#650D16] bg-[#FFF8EF] px-4 py-2 font-semibold uppercase tracking-wider text-[#650D16]"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Call Store</span>
              </a>
              <Link
                href="/contact"
                className="bg-[#650D16] px-4 py-2 font-semibold uppercase tracking-wider text-[#FFF8EF]"
              >
                Contact Store
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rateCards.map((card) => (
            <div
              key={card.title}
              className="velvet-burgundy border border-[#D4AF37]/50 p-6 text-[#FFF8EF]"
            >
              <p className="text-xs uppercase tracking-[0.18em] text-[#F2DDC3]/80">
                {card.title}
              </p>
              {refreshing ? (
                <div className="mt-3 h-10 w-36 animate-pulse bg-[#D4AF37]/20" />
              ) : card.val !== null ? (
                <p className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl font-bold text-[#D4AF37]">
                  ₹{Number(card.val).toLocaleString("en-IN")}
                </p>
              ) : (
                <p className="mt-3 font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#F2DDC3]">
                  {card.emptyNote}
                </p>
              )}
              {card.meta && (
                <p className="mt-2 text-[11px] text-[#F2DDC3]/75">
                  {card.meta.is_manual_override
                    ? "Store Manual Override"
                    : card.meta.source_name}{" "}
                  • {card.meta.rate_date}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-start gap-3 border border-[#A67C32]/40 bg-[#F2DDC3]/40 p-4 text-xs text-[#291811]/90">
          <Info className="h-4 w-4 text-[#650D16] shrink-0 mt-0.5" />
          <p>{bundle.disclaimer}</p>
        </div>

        <GoldRateChart history={history} />
      </section>
    </div>
  );
}
