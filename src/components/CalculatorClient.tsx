"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, Info } from "lucide-react";
import type { CalculatorSettings } from "@/lib/types";
import type { CentralPublishedRateBundle } from "@/lib/rates/types";

export function CalculatorClient({
  rateBundle,
  settings,
}: {
  rateBundle: CentralPublishedRateBundle;
  settings: CalculatorSettings;
}) {
  const [metal, setMetal] = useState<"gold" | "silver">("gold");
  const [purity, setPurity] = useState<"22K" | "24K" | "18K" | "925">("22K");
  const [weight, setWeight] = useState<string>("8");
  const [makingMode, setMakingMode] = useState<"percentage" | "fixed">("percentage");
  const [makingValue, setMakingValue] = useState<string>(
    String(settings.default_gold_making_pct)
  );
  const [stoneCharge, setStoneCharge] = useState<string>("0");
  const [customRateOverride, setCustomRateOverride] = useState<string>("");

  const handleMetalChange = (next: "gold" | "silver") => {
    setMetal(next);
    setCustomRateOverride("");
    if (next === "silver") {
      setPurity("925");
      setMakingValue(String(settings.default_silver_making_pct));
    } else {
      setPurity("22K");
      setMakingValue(String(settings.default_gold_making_pct));
    }
  };

  const publishedUnitRate = useMemo(() => {
    if (metal === "silver") {
      return rateBundle.silver999?.price_per_gram ?? null;
    }
    if (purity === "24K") return rateBundle.gold24k?.price_per_gram ?? null;
    if (purity === "18K") return rateBundle.gold18k?.price_per_gram ?? null;
    return rateBundle.gold22k?.price_per_gram ?? null;
  }, [metal, purity, rateBundle]);

  const effectiveRate = useMemo(() => {
    const manual = parseFloat(customRateOverride);
    if (!Number.isNaN(manual) && manual > 0) return manual;
    return publishedUnitRate ?? 0;
  }, [customRateOverride, publishedUnitRate]);

  const breakdown = useMemo(() => {
    const w = Math.max(0, parseFloat(weight) || 0);
    const mv = Math.max(0, parseFloat(makingValue) || 0);
    const sc = Math.max(0, parseFloat(stoneCharge) || 0);

    const metalValue = w * effectiveRate;
    const makingCharges =
      makingMode === "percentage" ? (metalValue * mv) / 100 : mv;
    const subtotal = metalValue + makingCharges + sc;
    const gstAmount = (subtotal * Number(settings.gst_percentage)) / 100;
    const total = subtotal + gstAmount;

    return {
      perGram: effectiveRate,
      metalValue,
      makingCharges,
      stoneCharges: sc,
      gstAmount,
      total,
    };
  }, [effectiveRate, weight, makingMode, makingValue, stoneCharge, settings]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 border border-[#A67C32]/40 bg-[#FFF8EF] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 text-[#650D16]">
          <Calculator className="h-5 w-5 text-[#A67C32]" />
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
            Jewellery Specifications
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {(["gold", "silver"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleMetalChange(m)}
              className={`py-2.5 text-xs font-semibold uppercase tracking-widest border ${
                metal === m
                  ? "bg-[#650D16] text-[#FFF8EF] border-[#650D16]"
                  : "bg-[#FFF8EF] text-[#291811] border-[#A67C32]/40"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
              Purity
            </label>
            <select
              value={purity}
              onChange={(e) => setPurity(e.target.value as typeof purity)}
              className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
            >
              {metal === "gold" ? (
                <>
                  <option value="22K">22K (916)</option>
                  <option value="24K">24K (999)</option>
                  <option value="18K">18K (750)</option>
                </>
              ) : (
                <option value="925">925 Sterling Silver</option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
              Weight (Grams)
            </label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        {publishedUnitRate === null && (
          <div className="border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 space-y-2">
            <p>
              No verified {purity} {metal} rate is currently published in the showroom database. You may enter an indicative rate per gram below or contact the showroom.
            </p>
            <input
              type="number"
              min="1"
              placeholder={`Enter ${purity} rate per gram (₹)`}
              value={customRateOverride}
              onChange={(e) => setCustomRateOverride(e.target.value)}
              className="w-full border border-amber-400 bg-white px-3 py-2 text-sm"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
              Making Charge Type
            </label>
            <select
              value={makingMode}
              onChange={(e) =>
                setMakingMode(e.target.value as "percentage" | "fixed")
              }
              className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount (₹)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
              Making Charge ({makingMode === "percentage" ? "%" : "₹"})
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={makingValue}
              onChange={(e) => setMakingValue(e.target.value)}
              className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Stone Charges (₹, Optional)
          </label>
          <input
            type="number"
            min="0"
            step="50"
            value={stoneCharge}
            onChange={(e) => setStoneCharge(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="lg:col-span-5 velvet-burgundy text-[#F2DDC3] p-6 sm:p-8 flex flex-col justify-between border border-[#D4AF37]/50">
        <div className="space-y-4">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.22em] text-[#D4AF37]">
            Indicative Estimate
          </p>
          <h3 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#FFF8EF]">
            Price Breakdown
          </h3>

          <div className="space-y-2.5 text-sm border-t border-[#D4AF37]/30 pt-4">
            <div className="flex justify-between">
              <span className="text-[#F2DDC3]/80">Applied Rate ({purity})</span>
              <span>
                {breakdown.perGram > 0
                  ? `₹${breakdown.perGram.toLocaleString("en-IN")}/g`
                  : "Rate Required"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#F2DDC3]/80">Metal Value</span>
              <span>₹{Math.round(breakdown.metalValue).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#F2DDC3]/80">Making Charges</span>
              <span>₹{Math.round(breakdown.makingCharges).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#F2DDC3]/80">Stone Charges</span>
              <span>₹{Math.round(breakdown.stoneCharges).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#F2DDC3]/80">
                Applicable Tax (GST {settings.gst_percentage}%)
              </span>
              <span>₹{Math.round(breakdown.gstAmount).toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="border-t border-[#D4AF37]/40 pt-4 flex items-baseline justify-between">
            <span className="text-xs uppercase tracking-widest text-[#D4AF37]">
              Estimated Total
            </span>
            <span className="font-[family-name:var(--font-cormorant)] text-4xl font-bold text-[#D4AF37]">
              ₹{Math.round(breakdown.total).toLocaleString("en-IN")}
            </span>
          </div>

          <p className="text-[11px] text-[#F2DDC3]/70">
            Source: {rateBundle.sourceSummary}
            {rateBundle.latestDate ? ` (${rateBundle.latestDate})` : ""}
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex items-start gap-2 border border-[#D4AF37]/30 bg-[#38090D]/60 p-3 text-[11px] text-[#F2DDC3]/85">
            <Info className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <p>{settings.disclaimer_text}</p>
          </div>
          <Link
            href="/contact"
            className="block w-full bg-[#D4AF37] py-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#38090D] hover:bg-[#F2DDC3]"
          >
            Confirm Final Quote at Showroom
          </Link>
        </div>
      </div>
    </div>
  );
}
