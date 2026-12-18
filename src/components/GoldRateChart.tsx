"use client";

import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Info } from "lucide-react";
import { getIstDateString } from "@/lib/rates/validator";
import type { MetalRateHistoryRecord } from "@/lib/rates/types";

type RangeKey = "7D" | "30D" | "90D" | "1Y";
type PurityKey = "22K" | "24K" | "18K";
type UnitKey = "gram" | "sovereign";

const RANGE_DAYS: Record<RangeKey, number> = {
  "7D": 7,
  "30D": 30,
  "90D": 90,
  "1Y": 365,
};

interface ChartPoint {
  date: string;
  price: number;
  perGram: number;
  perSovereign: number;
  sourceName: string;
  isCalculated: boolean;
  isShowroomVerified: boolean;
  intradayCount: number;
}

function sourcePriority(row: MetalRateHistoryRecord): number {
  if (row.is_manual_override || row.record_classification === "showroom_verified") {
    return 3;
  }
  if (row.source_code === "ponn_in") return 2;
  return 1;
}

export function GoldRateChart({ history }: { history: MetalRateHistoryRecord[] }) {
  const [range, setRange] = useState<RangeKey>("30D");
  const [purity, setPurity] = useState<PurityKey>("22K");
  const [unit, setUnit] = useState<UnitKey>("gram");

  // Build genuine daily points for selected purity (preferring showroom > Ponn.in > CSV backfill)
  const { series, hasGaps } = useMemo(() => {
    const byDate = new Map<
      string,
      { best: MetalRateHistoryRecord; count: number }
    >();

    for (const row of history) {
      if (row.metal_type !== "gold" || row.purity !== purity) continue;
      const existing = byDate.get(row.rate_date);
      if (!existing) {
        byDate.set(row.rate_date, { best: row, count: 1 });
      } else {
        const nextCount = existing.count + 1;
        const pNew = sourcePriority(row);
        const pOld = sourcePriority(existing.best);
        const useNew =
          pNew > pOld ||
          (pNew === pOld && row.created_at > existing.best.created_at);
        byDate.set(row.rate_date, {
          best: useNew ? row : existing.best,
          count: nextCount,
        });
      }
    }

    const cutoffMs = Date.now() - (RANGE_DAYS[range] - 1) * 86400000;
    const cutoffDate = getIstDateString(new Date(cutoffMs));

    const points: ChartPoint[] = Array.from(byDate.entries())
      .filter(([date]) => date >= cutoffDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, { best, count }]) => {
        const perGram = Number(best.price_per_gram);
        const perSovereign = Number(
          best.price_per_sovereign ?? perGram * 8
        );
        return {
          date,
          price: unit === "gram" ? perGram : perSovereign,
          perGram,
          perSovereign,
          sourceName: best.source_name,
          isCalculated: Boolean(best.is_calculated),
          isShowroomVerified:
            Boolean(best.is_manual_override) ||
            best.record_classification === "showroom_verified",
          intradayCount: count,
        };
      });

    // Check if there are multi-day gaps between recorded dates
    let gapDetected = false;
    for (let i = 1; i < points.length; i++) {
      const prevMs = Date.parse(points[i - 1].date);
      const curMs = Date.parse(points[i].date);
      if ((curMs - prevMs) / 86400000 > 2) {
        gapDetected = true;
        break;
      }
    }

    return { series: points, hasGaps: gapDetected };
  }, [history, purity, range, unit]);

  // Period Statistics (strictly from genuine recorded points)
  const stats = useMemo(() => {
    if (series.length === 0) return null;
    let high = series[0];
    let low = series[0];
    let sum = 0;

    for (const pt of series) {
      if (pt.price > high.price) high = pt;
      if (pt.price < low.price) low = pt;
      sum += pt.price;
    }

    const avg = Math.round(sum / series.length);
    const first = series[0];
    const last = series[series.length - 1];
    const diff = Number((last.price - first.price).toFixed(2));
    const pct =
      first.price > 0
        ? Number(((diff / first.price) * 100).toFixed(2))
        : 0;

    return { high, low, avg, diff, pct, count: series.length };
  }, [series]);

  // Recent daily movement rows
  const movementRows = useMemo(() => {
    const rows: Array<{
      date: string;
      price: number;
      changeRs: number | null;
      changePct: number | null;
      isCalculated: boolean;
      sourceName: string;
    }> = [];

    for (let i = 0; i < series.length; i++) {
      const cur = series[i];
      const prev = i > 0 ? series[i - 1] : null;
      const changeRs = prev
        ? Number((cur.price - prev.price).toFixed(2))
        : null;
      const changePct =
        changeRs !== null && prev && prev.price > 0
          ? Number(((changeRs / prev.price) * 100).toFixed(2))
          : null;
      rows.push({
        date: cur.date,
        price: cur.price,
        changeRs,
        changePct,
        isCalculated: cur.isCalculated,
        sourceName: cur.sourceName,
      });
    }
    return rows.reverse().slice(0, 12);
  }, [series]);

  const unitLabel = unit === "gram" ? "1g" : "Sovereign (8g)";

  return (
    <div className="space-y-6">
      <div className="border border-[#A67C32]/40 bg-[#FFF8EF] p-5 sm:p-7 space-y-6">
        {/* Header & Interactive Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#A67C32]/25 pb-5">
          <div>
            <p className="font-[family-name:var(--font-cinzel)] text-[11px] uppercase tracking-[0.24em] text-[#A67C32]">
              Kerala Gold Market Trend
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl sm:text-3xl font-semibold text-[#650D16]">
              Historical {purity} Gold Rate ({unitLabel})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Purity Selector */}
            <div
              className="inline-flex border border-[#A67C32]/40 bg-[#F2DDC3]/45 p-0.5"
              role="group"
              aria-label="Select gold purity"
            >
              {(["22K", "24K", "18K"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPurity(p)}
                  className={`px-3 py-1.5 text-xs font-semibold tracking-wider transition-colors ${
                    purity === p
                      ? "bg-[#650D16] text-[#FFF8EF]"
                      : "text-[#291811] hover:text-[#650D16]"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Unit Selector */}
            <div
              className="inline-flex border border-[#A67C32]/40 bg-[#F2DDC3]/45 p-0.5"
              role="group"
              aria-label="Select weight unit"
            >
              <button
                type="button"
                onClick={() => setUnit("gram")}
                className={`px-3 py-1.5 text-xs font-semibold tracking-wider transition-colors ${
                  unit === "gram"
                    ? "bg-[#650D16] text-[#FFF8EF]"
                    : "text-[#291811] hover:text-[#650D16]"
                }`}
              >
                Per Gram
              </button>
              <button
                type="button"
                onClick={() => setUnit("sovereign")}
                className={`px-3 py-1.5 text-xs font-semibold tracking-wider transition-colors ${
                  unit === "sovereign"
                    ? "bg-[#650D16] text-[#FFF8EF]"
                    : "text-[#291811] hover:text-[#650D16]"
                }`}
              >
                Per Sovereign
              </button>
            </div>

            {/* Date Range Selector */}
            <div
              className="inline-flex border border-[#A67C32]/40 bg-[#F2DDC3]/45 p-0.5"
              role="group"
              aria-label="Select time range"
            >
              {(["7D", "30D", "90D", "1Y"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 text-xs font-semibold tracking-wider transition-colors ${
                    range === r
                      ? "bg-[#650D16] text-[#FFF8EF]"
                      : "text-[#291811] hover:text-[#650D16]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Period Analytics Strip */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-[#A67C32]/30 bg-[#F2DDC3]/35 p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
                Period High ({range})
              </p>
              <p className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-bold text-[#650D16]">
                ₹{stats.high.price.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-[#291811]/70">
                on {stats.high.date}
              </p>
            </div>

            <div className="border border-[#A67C32]/30 bg-[#F2DDC3]/35 p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
                Period Low ({range})
              </p>
              <p className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-bold text-[#650D16]">
                ₹{stats.low.price.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-[#291811]/70">
                on {stats.low.date}
              </p>
            </div>

            <div className="border border-[#A67C32]/30 bg-[#F2DDC3]/35 p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
                Period Average ({stats.count} pts)
              </p>
              <p className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-bold text-[#291811]">
                ₹{stats.avg.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-[#291811]/70">
                {purity} • {unitLabel}
              </p>
            </div>

            <div className="border border-[#A67C32]/30 bg-[#F2DDC3]/35 p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
                Period Change ({range})
              </p>
              <p
                className={`mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-bold ${
                  stats.pct > 0
                    ? "text-amber-800"
                    : stats.pct < 0
                    ? "text-emerald-800"
                    : "text-[#291811]"
                }`}
              >
                {stats.pct > 0 ? "+" : ""}
                {stats.pct}%
              </p>
              <p className="text-[11px] text-[#291811]/70">
                {stats.diff >= 0 ? "+" : "-"}₹
                {Math.abs(stats.diff).toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        )}

        {/* Recharts Area / Line Visualization */}
        {series.length < 2 ? (
          <div className="border border-dashed border-[#A67C32]/40 bg-[#F2DDC3]/25 p-8 text-center text-sm text-[#291811]/75">
            {series.length === 0
              ? `Insufficient recorded ${purity} historical data in the selected ${range} window.`
              : `Only 1 genuine ${purity} record exists in the selected ${range} window (${series[0].date}). At least 2 recorded dates are required to plot a trend line.`}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={series}
                  margin={{ top: 10, right: 16, left: 6, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="vjGoldGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5D3B8" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "#291811" }}
                    minTickGap={24}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#291811" }}
                    domain={["auto", "auto"]}
                    tickFormatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
                    width={78}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const pt = payload[0].payload as ChartPoint;
                      return (
                        <div className="border border-[#D4AF37] bg-[#FFF8EF] p-3 shadow-lg text-xs text-[#291811] space-y-1">
                          <p className="font-semibold text-[#650D16]">{pt.date}</p>
                          <p className="font-bold text-sm text-[#650D16]">
                            {purity} ({unitLabel}): ₹{pt.price.toLocaleString("en-IN")}
                          </p>
                          <p className="text-[11px] text-[#291811]/75">
                            1g: ₹{pt.perGram.toLocaleString("en-IN")} • Sovereign (8g): ₹
                            {pt.perSovereign.toLocaleString("en-IN")}
                          </p>
                          <p className="text-[10px] text-[#A67C32]">
                            {pt.isShowroomVerified
                              ? "Showroom Verified Rate"
                              : pt.isCalculated
                              ? `Calculated ${purity} Reference (${pt.sourceName})`
                              : `Recorded Reference (${pt.sourceName})`}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke="#650D16"
                    strokeWidth={2.4}
                    fill="url(#vjGoldGradient)"
                    activeDot={{ r: 5, fill: "#D4AF37", stroke: "#650D16", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {hasGaps && (
              <p className="text-[11px] text-[#291811]/70">
                Note: Only actual recorded dates are plotted; missing historical dates are not interpolated.
              </p>
            )}
          </div>
        )}

        {/* Attribution, Calculation Disclosure & Disclaimer */}
        <div className="border-t border-[#A67C32]/25 pt-4 space-y-2 text-xs text-[#291811]/80">
          <p>
            Historical reference data:{" "}
            <a
              href="https://keralagoldrates.in/gold-rate-history.html"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#650D16] underline hover:text-[#A67C32]"
            >
              KeralaGoldRates.in
            </a>{" "}
            — licensed under{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#650D16] underline hover:text-[#A67C32]"
            >
              CC BY 4.0
            </a>
            . Current reference rates:{" "}
            <a
              href="https://ponn.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#650D16] underline hover:text-[#A67C32]"
            >
              Ponn.in
            </a>
            .
          </p>
          <p className="text-[11px] text-[#291811]/70">
            Data notes: Historical 22K rates reflect recorded Kerala market prices (monthly snapshots prior to December 2025, daily records thereafter); historical 24K and 18K figures from the KeralaGoldRates.in dataset are calculated reference prices derived from 22K, and sovereign figures use 8 grams per sovereign.
          </p>
          <div className="flex items-start gap-2 border border-[#A67C32]/30 bg-[#F2DDC3]/35 p-3 text-[11px] text-[#650D16]">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              Historical rates represent indicative Kerala market prices and may differ from actual Vyshakh Jewellers showroom rates.
            </p>
          </div>
        </div>
      </div>

      {/* Daily Price Movement Table */}
      {movementRows.length > 0 && (
        <div className="border border-[#A67C32]/35 bg-[#FFF8EF] overflow-x-auto">
          <div className="border-b border-[#A67C32]/25 bg-[#F2DDC3]/45 px-5 py-3 flex items-center justify-between">
            <h4 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#650D16]">
              Recent Recorded Movement — {purity} Gold ({unitLabel})
            </h4>
            <span className="text-[11px] text-[#291811]/70">
              Latest {movementRows.length} recorded entries
            </span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#A67C32]/20 text-[#A67C32] uppercase">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">
                  {purity} ({unitLabel})
                </th>
                <th className="px-5 py-3">Change (₹)</th>
                <th className="px-5 py-3">Change (%)</th>
                <th className="px-5 py-3">Source / Basis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A67C32]/15">
              {movementRows.map((row) => (
                <tr key={row.date}>
                  <td className="px-5 py-3 font-medium">{row.date}</td>
                  <td className="px-5 py-3 font-semibold text-[#650D16]">
                    ₹{row.price.toLocaleString("en-IN")}
                  </td>
                  <td
                    className={`px-5 py-3 font-medium ${
                      row.changeRs === null || row.changeRs === 0
                        ? "text-[#291811]/60"
                        : row.changeRs > 0
                        ? "text-amber-800"
                        : "text-emerald-800"
                    }`}
                  >
                    {row.changeRs === null
                      ? "—"
                      : `${row.changeRs > 0 ? "+" : "-"}₹${Math.abs(row.changeRs).toLocaleString("en-IN")}`}
                  </td>
                  <td
                    className={`px-5 py-3 font-medium ${
                      row.changePct === null || row.changePct === 0
                        ? "text-[#291811]/60"
                        : row.changePct > 0
                        ? "text-amber-800"
                        : "text-emerald-800"
                    }`}
                  >
                    {row.changePct === null
                      ? "—"
                      : `${row.changePct > 0 ? "+" : ""}${row.changePct}%`}
                  </td>
                  <td className="px-5 py-3 text-[#291811]/75">
                    {row.sourceName}
                    {row.isCalculated ? " (Calculated)" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
