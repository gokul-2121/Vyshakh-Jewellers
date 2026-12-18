"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Search, Shield } from "lucide-react";
import type { PublicRepairTrackingResult, RepairStatus } from "@/lib/types";

const REPAIR_STAGES: { key: RepairStatus; label: string }[] = [
  { key: "received", label: "Received" },
  { key: "under_assessment", label: "Under Assessment" },
  { key: "estimate_provided", label: "Estimate Provided" },
  { key: "customer_approval_pending", label: "Customer Approval Pending" },
  { key: "repair_in_progress", label: "Repair in Progress" },
  { key: "quality_inspection", label: "Quality Inspection" },
  { key: "ready_for_collection", label: "Ready for Collection" },
  { key: "completed", label: "Completed" },
];

export default function RepairTrackingPage() {
  const [jobRef, setJobRef] = useState("");
  const [phoneLast4, setPhoneLast4] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicRepairTrackingResult | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/repair-tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_reference: jobRef.trim(),
          phone_last4: phoneLast4.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No matching repair job found.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Unable to verify repair status right now.");
    } finally {
      setLoading(false);
    }
  };

  const currentStageIndex = result
    ? REPAIR_STAGES.findIndex((s) => s.key === result.current_status)
    : -1;

  return (
    <div>
      <section className="velvet-burgundy text-[#FFF8EF] py-14 border-b border-[#D4AF37]/40">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
            Secure Workshop Status
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold">
            Track Your Jewellery Repair
          </h1>
          <p className="mt-3 text-sm text-[#F2DDC3]/85">
            Enter your unique repair job reference and the last 4 digits of your registered mobile number to securely view your ornament&apos;s status.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 space-y-8">
        <form
          onSubmit={handleLookup}
          className="border border-[#A67C32]/40 bg-[#FFF8EF] p-6 sm:p-8 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
                Repair Job Reference *
              </label>
              <input
                type="text"
                required
                value={jobRef}
                onChange={(e) => setJobRef(e.target.value)}
                placeholder="e.g. VJ-REP-2026-001"
                className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm uppercase"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
                Last 4 Digits of Registered Mobile *
              </label>
              <input
                type="text"
                required
                maxLength={4}
                pattern="\d{4}"
                value={phoneLast4}
                onChange={(e) => setPhoneLast4(e.target.value)}
                placeholder="e.g. 7889"
                className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#291811]/70">
            <Shield className="h-4 w-4 text-[#650D16] shrink-0" />
            <span>
              Both fields are verified server-side. Other customers&apos; records are never exposed.
            </span>
          </div>

          {error && (
            <div className="border border-red-200 bg-red-50 p-3 text-xs text-red-900">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 w-full bg-[#650D16] py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D] disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? "Verifying..." : "Check Repair Status"}</span>
          </button>
        </form>

        {result && (
          <div className="border border-[#A67C32]/40 bg-[#F2DDC3]/35 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#A67C32]/25 pb-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#A67C32]">
                  Job Reference: {result.job_reference}
                </p>
                <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
                  {result.item_description}
                </h2>
                <p className="text-xs text-[#291811]/75">{result.service_type}</p>
              </div>
              <div className="text-right">
                <span className="inline-block bg-[#650D16] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#F2DDC3]">
                  {REPAIR_STAGES[currentStageIndex]?.label || result.current_status}
                </span>
                {result.estimated_cost != null && (
                  <p className="mt-1 text-xs text-[#291811]">
                    Estimate: ₹{Number(result.estimated_cost).toLocaleString("en-IN")}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {REPAIR_STAGES.map((stage, idx) => {
                const done = idx <= currentStageIndex;
                return (
                  <div
                    key={stage.key}
                    className={`border p-3 text-xs ${
                      done
                        ? "border-[#650D16] bg-[#FFF8EF] text-[#650D16] font-semibold"
                        : "border-[#A67C32]/25 bg-[#FFF8EF]/50 text-[#291811]/55"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#650D16]" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      <span>Step {idx + 1}</span>
                    </div>
                    <p>{stage.label}</p>
                  </div>
                );
              })}
            </div>

            {result.history.length > 0 && (
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#A67C32]">
                  Status Updates
                </h3>
                <div className="space-y-2">
                  {result.history.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-start justify-between gap-4 border-b border-[#A67C32]/15 pb-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#650D16] capitalize">
                          {h.status.replaceAll("_", " ")}
                        </span>
                        {h.public_note && (
                          <p className="text-[#291811]/80 mt-0.5">{h.public_note}</p>
                        )}
                      </div>
                      <span className="text-[#291811]/60 shrink-0">
                        {new Date(h.created_at).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
