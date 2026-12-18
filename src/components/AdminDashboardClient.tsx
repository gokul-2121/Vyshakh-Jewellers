"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Download,
  Gem,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AdminMetalRateManager } from "./AdminMetalRateManager";
import type {
  BusinessSettings,
  CalculatorSettings,
  Product,
} from "@/lib/types";
import type {
  HistoricalImportLogRecord,
  MetalRateHistoryRecord,
  MetalRateSettings,
  MetalRateSyncLogRecord,
  PublishedMetalRateRecord,
} from "@/lib/rates/types";

interface AdminProps {
  adminEmail: string;
  products: Product[];
  rateModuleData: {
    settings: MetalRateSettings;
    published: PublishedMetalRateRecord[];
    pendingHistory: MetalRateHistoryRecord[];
    recentHistory: MetalRateHistoryRecord[];
    totalHistoryCount: number;
    earliestHistoryDate: string | null;
    latestHistoryDate: string | null;
    syncLogs: MetalRateSyncLogRecord[];
    importLogs: HistoricalImportLogRecord[];
    sources: Array<Record<string, unknown>>;
  };
  businessSettings: BusinessSettings;
  calculatorSettings: CalculatorSettings;
  productEnquiries: Array<Record<string, unknown>>;
  serviceEnquiries: Array<Record<string, unknown>>;
  appointments: Array<Record<string, unknown>>;
  repairJobs: Array<Record<string, unknown>>;
}

type Tab =
  | "overview"
  | "products"
  | "rates"
  | "enquiries"
  | "repairs"
  | "appointments"
  | "website";

export function AdminDashboardClient({
  adminEmail,
  products,
  rateModuleData,
  businessSettings,
  calculatorSettings,
  productEnquiries,
  serviceEnquiries,
  appointments,
  repairJobs,
}: AdminProps) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [feedback, setFeedback] = useState<string | null>(null);

  const published22k = rateModuleData.published.find(
    (r) => r.metal_type === "gold" && r.purity === "22K"
  );

  // New Product form state
  const [pCode, setPCode] = useState("");
  const [pName, setPName] = useState("");
  const [pMetal, setPMetal] = useState<"gold" | "silver">("gold");
  const [pPurity, setPPurity] = useState("22K (916)");
  const [pWeight, setPWeight] = useState("");
  const [pDesc, setPDesc] = useState("");

  // New Repair Job state
  const [repRef, setRepRef] = useState(`VJ-REP-${new Date().getFullYear()}-001`);
  const [repCust, setRepCust] = useState("");
  const [repPhone, setRepPhone] = useState("");
  const [repItem, setRepItem] = useState("");
  const [repType, setRepType] = useState("Professional Soldering");
  const [repCost, setRepCost] = useState("");

  // Business Settings state
  const [bs, setBs] = useState(businessSettings);

  const callAdminAction = async (action: string, payload: Record<string, unknown>) => {
    setFeedback(null);
    const res = await fetch("/api/admin/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(`Error: ${data.error || "Action failed"}`);
      return false;
    }
    setFeedback("Saved successfully.");
    router.refresh();
    return true;
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase?.auth.signOut();
    router.push("/admin/login");
  };

  const exportCsv = (rows: Array<Record<string, unknown>>, filename: string) => {
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(","),
      ...rows.map((r) =>
        headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "products", label: "Products", icon: <Gem className="h-4 w-4" /> },
    { id: "rates", label: "Rates & Calc", icon: <TrendingUp className="h-4 w-4" /> },
    { id: "enquiries", label: "Enquiries", icon: <MessageSquare className="h-4 w-4" /> },
    { id: "repairs", label: "Repairs", icon: <Wrench className="h-4 w-4" /> },
    { id: "appointments", label: "Appointments", icon: <Calendar className="h-4 w-4" /> },
    { id: "website", label: "Website Settings", icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#A67C32]/40 pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#A67C32]">
            Vyshakh Jewellers • Protected Admin
          </p>
          <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#650D16]">
            Showroom Management Dashboard
          </h1>
          <p className="text-xs text-[#291811]/70">Signed in as {adminEmail}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 border border-[#650D16] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF]"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider ${
              tab === t.id
                ? "bg-[#650D16] text-[#FFF8EF] border-[#650D16]"
                : "bg-[#FFF8EF] text-[#291811] border-[#A67C32]/40 hover:border-[#650D16]"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div className="border border-[#D4AF37] bg-[#F2DDC3]/60 px-4 py-3 text-xs font-medium text-[#650D16]">
          {feedback}
        </div>
      )}

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {[
            { label: "Total Products", val: products.length },
            { label: "Published", val: products.filter((p) => p.is_published).length },
            {
              label: "New Enquiries",
              val:
                productEnquiries.filter((e) => e.status === "new").length +
                serviceEnquiries.filter((e) => e.status === "new").length,
            },
            {
              label: "Pending Visits",
              val: appointments.filter((a) => a.status === "pending").length,
            },
            {
              label: "Active Repairs",
              val: repairJobs.filter((r) => r.current_status !== "completed").length,
            },
            {
              label: "22K Rate / g",
              val: published22k
                ? `₹${Number(published22k.price_per_gram).toLocaleString("en-IN")}`
                : "Pending",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="border border-[#A67C32]/35 bg-[#FFF8EF] p-4"
            >
              <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
                {stat.label}
              </p>
              <p className="mt-1 font-[family-name:var(--font-cormorant)] text-3xl font-bold text-[#650D16]">
                {stat.val}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* PRODUCTS */}
      {tab === "products" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await callAdminAction("upsert_product", {
                product_code: pCode,
                name: pName,
                metal_type: pMetal,
                purity: pPurity,
                approx_weight_grams: pWeight || null,
                description: pDesc,
                is_published: true,
                is_demo: false,
              });
              if (ok) {
                setPCode("");
                setPName("");
                setPWeight("");
                setPDesc("");
              }
            }}
            className="border border-[#A67C32]/40 bg-[#F2DDC3]/30 p-5 space-y-4"
          >
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              Add New Jewellery Piece
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                required
                placeholder="Code (e.g. VJ-G-009)"
                value={pCode}
                onChange={(e) => setPCode(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Product Name"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-sm"
              />
              <select
                value={pMetal}
                onChange={(e) => setPMetal(e.target.value as "gold" | "silver")}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-sm"
              >
                <option value="gold">Gold</option>
                <option value="silver">Silver</option>
              </select>
              <input
                required
                placeholder="Purity (e.g. 22K (916))"
                value={pPurity}
                onChange={(e) => setPPurity(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="number"
                step="0.01"
                placeholder="Approx Weight (grams)"
                value={pWeight}
                onChange={(e) => setPWeight(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Description"
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                className="sm:col-span-2 border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="bg-[#650D16] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#FFF8EF]"
            >
              Add Product
            </button>
          </form>

          <div className="overflow-x-auto border border-[#A67C32]/35 bg-[#FFF8EF]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2DDC3]/60 text-[#650D16] uppercase">
                <tr>
                  <th className="p-3">Code</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Metal / Purity</th>
                  <th className="p-3">Weight</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A67C32]/20">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3 font-medium">{p.product_code}</td>
                    <td className="p-3">{p.name}</td>
                    <td className="p-3">
                      {p.metal_type} • {p.purity}
                    </td>
                    <td className="p-3">
                      {p.approx_weight_grams ? `${p.approx_weight_grams}g` : "—"}
                    </td>
                    <td className="p-3">
                      {p.is_published ? "Published" : "Draft"}{" "}
                      {p.is_demo ? "(Demo)" : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* METAL RATES & CALCULATOR */}
      {tab === "rates" && (
        <AdminMetalRateManager
          initialSettings={rateModuleData.settings}
          publishedRates={rateModuleData.published}
          pendingHistory={rateModuleData.pendingHistory}
          recentHistory={rateModuleData.recentHistory}
          totalHistoryCount={rateModuleData.totalHistoryCount}
          earliestHistoryDate={rateModuleData.earliestHistoryDate}
          latestHistoryDate={rateModuleData.latestHistoryDate}
          syncLogs={rateModuleData.syncLogs}
          importLogs={rateModuleData.importLogs}
          sources={rateModuleData.sources}
          calculatorSettings={calculatorSettings}
          onCalculatorSave={(nextCalc) =>
            callAdminAction("update_calculator", { ...nextCalc })
          }
        />
      )}

      {/* ENQUIRIES */}
      {tab === "enquiries" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                exportCsv(productEnquiries, "vyshakh-product-enquiries.csv")
              }
              className="inline-flex items-center gap-2 border border-[#650D16] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#650D16]"
            >
              <Download className="h-4 w-4" />
              <span>Export Product Enquiries CSV</span>
            </button>
          </div>
          <div className="border border-[#A67C32]/35 bg-[#FFF8EF] p-5 space-y-3">
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              Product &amp; Service Enquiries ({productEnquiries.length + serviceEnquiries.length})
            </h2>
            {productEnquiries.length === 0 && serviceEnquiries.length === 0 ? (
              <p className="text-xs text-[#291811]/70">No enquiries recorded yet.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {productEnquiries.map((e) => (
                  <div
                    key={String(e.id)}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A67C32]/20 pb-2"
                  >
                    <div>
                      <strong>{String(e.customer_name)}</strong> ({String(e.customer_phone)}) —{" "}
                      {String(e.product_name || "General")}
                    </div>
                    <select
                      value={String(e.status)}
                      onChange={(ev) =>
                        callAdminAction("update_enquiry", {
                          table: "product_enquiries",
                          id: e.id,
                          status: ev.target.value,
                        })
                      }
                      className="border border-[#A67C32]/40 px-2 py-1"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="quoted">Quoted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* REPAIRS */}
      {tab === "repairs" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await callAdminAction("create_repair_job", {
                job_reference: repRef,
                customer_name: repCust,
                customer_phone: repPhone,
                item_description: repItem,
                service_type: repType,
                estimated_cost: repCost || null,
              });
              if (ok) {
                setRepCust("");
                setRepPhone("");
                setRepItem("");
                setRepCost("");
              }
            }}
            className="border border-[#A67C32]/40 bg-[#F2DDC3]/30 p-5 space-y-4"
          >
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              Create Repair Job Reference
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input
                required
                placeholder="Job Reference (e.g. VJ-REP-2026-001)"
                value={repRef}
                onChange={(e) => setRepRef(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2"
              />
              <input
                required
                placeholder="Customer Name"
                value={repCust}
                onChange={(e) => setRepCust(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2"
              />
              <input
                required
                placeholder="Customer Mobile"
                value={repPhone}
                onChange={(e) => setRepPhone(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2"
              />
              <input
                required
                placeholder="Ornament Description"
                value={repItem}
                onChange={(e) => setRepItem(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2"
              />
              <input
                required
                placeholder="Service Type"
                value={repType}
                onChange={(e) => setRepType(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2"
              />
              <input
                type="number"
                placeholder="Estimate (₹, Optional)"
                value={repCost}
                onChange={(e) => setRepCost(e.target.value)}
                className="border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="bg-[#650D16] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#FFF8EF]"
            >
              Generate Repair Job
            </button>
          </form>

          <div className="border border-[#A67C32]/35 bg-[#FFF8EF] p-5 space-y-3 text-xs">
            <h3 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              Active Repair Jobs ({repairJobs.length})
            </h3>
            {repairJobs.map((job) => (
              <div
                key={String(job.id)}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A67C32]/20 pb-2"
              >
                <div>
                  <strong>{String(job.job_reference)}</strong> • {String(job.customer_name)} —{" "}
                  {String(job.item_description)}
                </div>
                <select
                  value={String(job.current_status)}
                  onChange={(ev) =>
                    callAdminAction("update_repair_status", {
                      id: job.id,
                      current_status: ev.target.value,
                    })
                  }
                  className="border border-[#A67C32]/40 px-2 py-1"
                >
                  <option value="received">Received</option>
                  <option value="under_assessment">Under Assessment</option>
                  <option value="estimate_provided">Estimate Provided</option>
                  <option value="customer_approval_pending">Customer Approval Pending</option>
                  <option value="repair_in_progress">Repair in Progress</option>
                  <option value="quality_inspection">Quality Inspection</option>
                  <option value="ready_for_collection">Ready for Collection</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* APPOINTMENTS */}
      {tab === "appointments" && (
        <div className="border border-[#A67C32]/35 bg-[#FFF8EF] p-5 space-y-3 text-xs">
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
            Showroom Appointments ({appointments.length})
          </h2>
          {appointments.length === 0 ? (
            <p className="text-[#291811]/70">No appointments scheduled yet.</p>
          ) : (
            appointments.map((a) => (
              <div
                key={String(a.id)}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A67C32]/20 pb-2"
              >
                <div>
                  <strong>{String(a.customer_name)}</strong> ({String(a.customer_phone)}) •{" "}
                  {String(a.appointment_type)} on {String(a.preferred_date)} ({String(a.preferred_time_slot)})
                </div>
                <select
                  value={String(a.status)}
                  onChange={(ev) =>
                    callAdminAction("update_appointment", {
                      id: a.id,
                      status: ev.target.value,
                    })
                  }
                  className="border border-[#A67C32]/40 px-2 py-1"
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rescheduled">Rescheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {/* WEBSITE & BUSINESS SETTINGS */}
      {tab === "website" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            callAdminAction("update_business_settings", { ...bs });
          }}
          className="border border-[#A67C32]/40 bg-[#FFF8EF] p-6 space-y-5 text-xs"
        >
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
            Business Hours, Owner Confirmations &amp; SEO Metadata
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">Mon–Sat Hours</label>
              <input
                value={bs.opening_hours_mon_sat}
                onChange={(e) =>
                  setBs({ ...bs, opening_hours_mon_sat: e.target.value })
                }
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">Sunday Hours</label>
              <input
                value={bs.sunday_hours}
                onChange={(e) => setBs({ ...bs, sunday_hours: e.target.value })}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">Landline</label>
              <input
                value={bs.landline}
                onChange={(e) => setBs({ ...bs, landline: e.target.value })}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">Mobile</label>
              <input
                value={bs.mobile}
                onChange={(e) => setBs({ ...bs, mobile: e.target.value })}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#A67C32]/20 pt-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={bs.sunday_hours_confirmed}
                onChange={(e) =>
                  setBs({ ...bs, sunday_hours_confirmed: e.target.checked })
                }
              />
              <span>Sunday opening hours confirmed by owner</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={bs.years_experience_confirmed}
                onChange={(e) =>
                  setBs({ ...bs, years_experience_confirmed: e.target.checked })
                }
              />
              <span>30+ years experience claim confirmed by owner</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={bs.certifications_verified}
                onChange={(e) =>
                  setBs({ ...bs, certifications_verified: e.target.checked })
                }
              />
              <span>BIS / purity certification claims verified</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={bs.free_assessment_confirmed}
                onChange={(e) =>
                  setBs({ ...bs, free_assessment_confirmed: e.target.checked })
                }
              />
              <span>Free repair assessment offer confirmed</span>
            </label>
          </div>

          <div className="space-y-3 border-t border-[#A67C32]/20 pt-4">
            <div>
              <label className="block mb-1">SEO Title</label>
              <input
                value={bs.seo_title}
                onChange={(e) => setBs({ ...bs, seo_title: e.target.value })}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">SEO Description</label>
              <textarea
                rows={2}
                value={bs.seo_description}
                onChange={(e) =>
                  setBs({ ...bs, seo_description: e.target.value })
                }
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
          </div>

          <button
            type="submit"
            className="bg-[#650D16] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#FFF8EF]"
          >
            Save Website Settings
          </button>
        </form>
      )}
    </div>
  );
}
