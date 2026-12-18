"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Database,
  Eye,
  RefreshCw,
  ShieldAlert,
  Unlock,
  Upload,
  X,
} from "lucide-react";
import type { CalculatorSettings } from "@/lib/types";
import type {
  HistoricalCsvPreview,
  HistoricalImportLogRecord,
  MetalRateHistoryRecord,
  MetalRateSettings,
  MetalRateSyncLogRecord,
  OperatingMode,
  PublishedMetalRateRecord,
} from "@/lib/rates/types";

interface AdminMetalRateManagerProps {
  initialSettings: MetalRateSettings;
  publishedRates: PublishedMetalRateRecord[];
  pendingHistory: MetalRateHistoryRecord[];
  recentHistory: MetalRateHistoryRecord[];
  totalHistoryCount: number;
  earliestHistoryDate: string | null;
  latestHistoryDate: string | null;
  syncLogs: MetalRateSyncLogRecord[];
  importLogs: HistoricalImportLogRecord[];
  sources: Array<Record<string, unknown>>;
  calculatorSettings: CalculatorSettings;
  onCalculatorSave: (calc: CalculatorSettings) => Promise<boolean>;
}

export function AdminMetalRateManager({
  initialSettings,
  publishedRates,
  pendingHistory,
  recentHistory,
  totalHistoryCount,
  earliestHistoryDate,
  latestHistoryDate,
  syncLogs,
  importLogs,
  sources,
  calculatorSettings,
  onCalculatorSave,
}: AdminMetalRateManagerProps) {
  const router = useRouter();
  const [settings, setSettings] = useState<MetalRateSettings>(initialSettings);
  const [calc, setCalc] = useState<CalculatorSettings>(calculatorSettings);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [csvPreview, setCsvPreview] = useState<HistoricalCsvPreview | null>(null);
  const [uploadedCsvText, setUploadedCsvText] = useState<string | null>(null);

  const findPub = (metal: "gold" | "silver", purity: string) =>
    publishedRates.find((r) => r.metal_type === metal && r.purity === purity);

  const pub24 = findPub("gold", "24K");
  const pub22 = findPub("gold", "22K");
  const pub18 = findPub("gold", "18K");
  const pubSilver = findPub("silver", "999");

  // Manual override form state
  const [ov24, setOv24] = useState(pub24 ? String(pub24.price_per_gram) : "");
  const [ov22, setOv22] = useState(pub22 ? String(pub22.price_per_gram) : "");
  const [ov18, setOv18] = useState(pub18 ? String(pub18.price_per_gram) : "");
  const [ovSilver, setOvSilver] = useState(
    pubSilver ? String(pubSilver.price_per_gram) : ""
  );
  const [ovDate, setOvDate] = useState(new Date().toISOString().split("T")[0]);
  const [ovReason, setOvReason] = useState("Showroom counter rate publication");
  const [ovExpires, setOvExpires] = useState("");

  const callRatesApi = async (
    action: string,
    payload: Record<string, unknown> = {}
  ) => {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(`Error: ${data.error || "Operation failed"}`);
        return false;
      }
      if (data.preview) setCsvPreview(data.preview);
      setNotice(data.message || (data.preview ? "CSV validated. Review preview below before importing." : "Metal rate action completed."));
      router.refresh();
      return true;
    } catch {
      setNotice("Network error while updating metal rates.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const hasActiveOverride = publishedRates.some((r) => r.is_manual_override);

  return (
    <div className="space-y-8">
      {/* Top Sync Health & Quick Sync Bar */}
      <div className="velvet-burgundy border border-[#D4AF37]/50 p-5 text-[#F2DDC3] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4AF37]">
            Automated Rate Engine • Mode: {settings.operating_mode.replaceAll("_", " ")}
          </p>
          <p className="text-xs text-[#F2DDC3]/85">
            Last Sync:{" "}
            {settings.last_sync_at
              ? new Date(settings.last_sync_at).toLocaleString("en-IN")
              : "Never"}{" "}
            • Last Success:{" "}
            {settings.last_success_at
              ? new Date(settings.last_success_at).toLocaleString("en-IN")
              : "Never"}{" "}
            • Consecutive Failures: {settings.consecutive_failures}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {hasActiveOverride && (
            <button
              type="button"
              disabled={busy}
              onClick={() => callRatesApi("release_override")}
              className="inline-flex items-center gap-1.5 border border-[#D4AF37] bg-[#38090D] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#38090D]"
            >
              <Unlock className="h-3.5 w-3.5" />
              <span>Release Manual Override</span>
            </button>
          )}
          <button
            type="button"
            disabled={busy || !settings.external_api_enabled}
            onClick={() => callRatesApi("sync_now")}
            className="inline-flex items-center gap-1.5 bg-[#D4AF37] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#38090D] hover:bg-[#F2DDC3] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
            <span>Sync Provider Now</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="border border-[#D4AF37] bg-[#F2DDC3]/60 px-4 py-3 text-xs font-medium text-[#650D16]">
          {notice}
        </div>
      )}

      {/* Current Published Showroom Rates */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Published 22K Gold / g", row: pub22 },
          { label: "Published 24K Gold / g", row: pub24 },
          { label: "Published 18K Gold / g", row: pub18 },
          { label: "Published Silver 999 / g", row: pubSilver },
        ].map((card) => (
          <div
            key={card.label}
            className="border border-[#A67C32]/40 bg-[#FFF8EF] p-4 space-y-1"
          >
            <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
              {card.label}
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-3xl font-bold text-[#650D16]">
              {card.row
                ? `₹${Number(card.row.price_per_gram).toLocaleString("en-IN")}`
                : "Not Published"}
            </p>
            {card.row && (
              <p className="text-[11px] text-[#291811]/70">
                {card.row.is_manual_override ? "Manual Override" : card.row.source_name} •{" "}
                {card.row.rate_date}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Pending Approvals Queue (Comparison vs Current Store Rates) */}
      <div className="border border-[#A67C32]/40 bg-[#FFF8EF] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
            Pending Fetched Rate Approvals ({pendingHistory.length})
          </h2>
        </div>

        {pendingHistory.length === 0 ? (
          <p className="text-xs text-[#291811]/70">
            No pending rate updates awaiting review.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#A67C32]/30 text-[#A67C32] uppercase">
                <tr>
                  <th className="py-2 pr-3">Metal / Purity</th>
                  <th className="py-2 pr-3">Fetched Rate</th>
                  <th className="py-2 pr-3">Current Published</th>
                  <th className="py-2 pr-3">Delta</th>
                  <th className="py-2 pr-3">Date / Source</th>
                  <th className="py-2">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A67C32]/15">
                {pendingHistory.map((item) => {
                  const cur = findPub(item.metal_type, item.purity);
                  const diff = cur
                    ? Number(item.price_per_gram) - Number(cur.price_per_gram)
                    : null;
                  return (
                    <tr key={item.id}>
                      <td className="py-3 pr-3 font-semibold text-[#650D16] capitalize">
                        {item.metal_type} {item.purity}
                        {item.is_abnormal_change && (
                          <span className="ml-2 inline-flex items-center gap-1 bg-red-100 px-1.5 py-0.5 text-[10px] text-red-900">
                            <AlertTriangle className="h-3 w-3" /> Abnormal
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-3 font-bold">
                        ₹{Number(item.price_per_gram).toLocaleString("en-IN")}/g
                      </td>
                      <td className="py-3 pr-3">
                        {cur
                          ? `₹${Number(cur.price_per_gram).toLocaleString("en-IN")}/g`
                          : "—"}
                      </td>
                      <td className="py-3 pr-3">
                        {diff !== null ? (
                          <span>
                            {diff >= 0 ? "+" : ""}₹{diff.toFixed(2)} (
                            {item.pct_change_from_prev ?? 0}%)
                          </span>
                        ) : (
                          "New"
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        {item.rate_date} • {item.source_name}
                      </td>
                      <td className="py-3 flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            callRatesApi("approve_history", { historyId: item.id })
                          }
                          className="inline-flex items-center gap-1 bg-[#650D16] px-2.5 py-1 text-[11px] text-[#FFF8EF] hover:bg-[#38090D]"
                        >
                          <Check className="h-3 w-3" /> Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            callRatesApi("reject_history", { historyId: item.id })
                          }
                          className="inline-flex items-center gap-1 border border-[#A67C32]/50 px-2.5 py-1 text-[11px] text-[#291811] hover:border-red-700"
                        >
                          <X className="h-3 w-3" /> Reject
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manual Override & Provider / Automation Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            callRatesApi("manual_override", {
              gold_24k_per_gram: ov24 ? Number(ov24) : undefined,
              gold_22k_per_gram: ov22 ? Number(ov22) : undefined,
              gold_18k_per_gram: ov18 ? Number(ov18) : undefined,
              silver_per_gram: ovSilver ? Number(ovSilver) : undefined,
              rate_date: ovDate,
              override_reason: ovReason,
              override_expires_at: ovExpires || null,
            });
          }}
          className="border border-[#A67C32]/40 bg-[#FFF8EF] p-6 space-y-4 text-xs"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#650D16]" />
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
              Manual Rate Override (Priority)
            </h2>
          </div>
          <p className="text-[#291811]/75">
            Manual overrides take priority over automated syncs until released or until the optional expiry time. Silver rates are published strictly via verified providers or this admin form.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-1">24K Gold / g (₹)</label>
              <input
                type="number"
                step="0.01"
                value={ov24}
                onChange={(e) => setOv24(e.target.value)}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">22K Gold / g (₹)</label>
              <input
                type="number"
                step="0.01"
                value={ov22}
                onChange={(e) => setOv22(e.target.value)}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">18K Gold / g (₹)</label>
              <input
                type="number"
                step="0.01"
                value={ov18}
                onChange={(e) => setOv18(e.target.value)}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">Silver 999 / g (₹)</label>
              <input
                type="number"
                step="0.01"
                value={ovSilver}
                onChange={(e) => setOvSilver(e.target.value)}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">Rate Date *</label>
              <input
                type="date"
                required
                value={ovDate}
                onChange={(e) => setOvDate(e.target.value)}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">Expiry (Optional)</label>
              <input
                type="datetime-local"
                value={ovExpires}
                onChange={(e) => setOvExpires(e.target.value)}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div className="col-span-2">
              <label className="block mb-1">Override Reason *</label>
              <input
                required
                value={ovReason}
                onChange={(e) => setOvReason(e.target.value)}
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-[#650D16] py-3 font-semibold uppercase tracking-widest text-[#FFF8EF] hover:bg-[#38090D]"
          >
            Publish Manual Override
          </button>
        </form>

        {/* Operating Mode, Provider & Notifications Configuration */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            callRatesApi("update_settings", { ...settings });
          }}
          className="border border-[#A67C32]/40 bg-[#FFF8EF] p-6 space-y-4 text-xs"
        >
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
            Automation, Provider &amp; Alert Settings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1">Operating Mode</label>
              <select
                value={settings.operating_mode}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    operating_mode: e.target.value as OperatingMode,
                  })
                }
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              >
                <option value="auto_fetch_approval">
                  Auto Fetch + Admin Approval (Default)
                </option>
                <option value="auto_publish">Fully Automatic Publishing</option>
                <option value="manual_only">Manual Rate Management Only</option>
              </select>
            </div>

            <div>
              <label className="block mb-1">Active Gold Provider</label>
              <select
                value={settings.active_gold_provider}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    active_gold_provider: e.target.value,
                  })
                }
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              >
                {sources.length > 0 ? (
                  sources
                    .filter((s) => s.code !== "manual_admin")
                    .map((s) => (
                      <option key={String(s.code)} value={String(s.code)}>
                        {String(s.name)}
                      </option>
                    ))
                ) : (
                  <>
                    <option value="ponn_in">Ponn.in Kerala Gold Reference</option>
                    <option value="akgsma_feed">AKGSMA Authorised Feed</option>
                    <option value="ibja_licensed">IBJA Licensed Bullion API</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block mb-1">Abnormal Movement Threshold (%)</label>
              <input
                type="number"
                step="0.25"
                min="0.5"
                value={settings.abnormal_change_threshold_pct}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    abnormal_change_threshold_pct: Number(e.target.value),
                  })
                }
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>

            <div>
              <label className="block mb-1">Stale Warning After (Hours)</label>
              <input
                type="number"
                min="1"
                value={settings.stale_after_hours}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    stale_after_hours: Number(e.target.value),
                  })
                }
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>

            <div>
              <label className="block mb-1">Admin Alert Email</label>
              <input
                type="email"
                value={settings.notification_email || ""}
                onChange={(e) =>
                  setSettings({ ...settings, notification_email: e.target.value })
                }
                placeholder="owner@vyshakhjewellers.com"
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>

            <div>
              <label className="block mb-1">WhatsApp Alert Number</label>
              <input
                value={settings.whatsapp_alert_number || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    whatsapp_alert_number: e.target.value,
                  })
                }
                placeholder="916238907889"
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#A67C32]/20">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.automation_enabled}
                onChange={(e) =>
                  setSettings({ ...settings, automation_enabled: e.target.checked })
                }
              />
              <span>Enable 15-min IST Scheduled Automation</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.external_api_enabled}
                onChange={(e) =>
                  setSettings({ ...settings, external_api_enabled: e.target.checked })
                }
              />
              <span>Enable External API Integration</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.notify_on_pending_approval}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notify_on_pending_approval: e.target.checked,
                  })
                }
              />
              <span>Alert on Pending Approvals</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.notify_on_api_failure}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notify_on_api_failure: e.target.checked,
                  })
                }
              />
              <span>Alert on Repeated API Failures</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-[#650D16] py-3 font-semibold uppercase tracking-widest text-[#FFF8EF] hover:bg-[#38090D]"
          >
            Save Automation Settings
          </button>
        </form>
      </div>

      {/* Sync Execution Logs & Calculator Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-[#A67C32]/40 bg-[#FFF8EF] p-5 space-y-3">
          <h3 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
            Synchronisation &amp; Error Logs ({syncLogs.length})
          </h3>
          {syncLogs.length === 0 ? (
            <p className="text-xs text-[#291811]/70">No sync logs recorded yet.</p>
          ) : (
            <div className="max-h-64 overflow-y-auto divide-y divide-[#A67C32]/15 text-xs">
              {syncLogs.map((log) => (
                <div key={log.id} className="py-2 flex items-start justify-between gap-3">
                  <div>
                    <span className="font-semibold text-[#650D16] uppercase">
                      {log.status}
                    </span>{" "}
                    • {log.provider_code} ({log.trigger_type})
                    {log.error_message && (
                      <p className="text-[#291811]/80 mt-0.5">{log.error_message}</p>
                    )}
                  </div>
                  <span className="text-[#291811]/60 shrink-0">
                    {new Date(log.created_at).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onCalculatorSave(calc);
          }}
          className="lg:col-span-5 border border-[#A67C32]/40 bg-[#FFF8EF] p-5 space-y-3 text-xs"
        >
          <h3 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
            Calculator Tax &amp; Making Defaults
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-1">GST (%)</label>
              <input
                type="number"
                step="0.1"
                value={calc.gst_percentage}
                onChange={(e) =>
                  setCalc({ ...calc, gst_percentage: Number(e.target.value) })
                }
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
            <div>
              <label className="block mb-1">Default Gold Making (%)</label>
              <input
                type="number"
                step="0.5"
                value={calc.default_gold_making_pct}
                onChange={(e) =>
                  setCalc({
                    ...calc,
                    default_gold_making_pct: Number(e.target.value),
                  })
                }
                className="w-full border border-[#A67C32]/40 px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="block mb-1">Disclaimer Text</label>
            <textarea
              rows={3}
              value={calc.disclaimer_text}
              onChange={(e) =>
                setCalc({ ...calc, disclaimer_text: e.target.value })
              }
              className="w-full border border-[#A67C32]/40 px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#650D16] py-2.5 font-semibold uppercase tracking-widest text-[#FFF8EF]"
          >
            Save Calculator Settings
          </button>
        </form>
      </div>

      {/* Historical Rate Management (CC BY 4.0 CSV Import, Preview & Audit Ledger) */}
      <div className="border border-[#A67C32]/40 bg-[#FFF8EF] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#A67C32]/25 pb-4">
          <div>
            <div className="flex items-center gap-2 text-[#650D16]">
              <Database className="h-5 w-5 text-[#A67C32]" />
              <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
                Historical Rate Management &amp; Backfill
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#291811]/75">
              Source: KeralaGoldRates.in (CC BY 4.0) for historical backfill • Ponn.in for ongoing daily sync. External imports never overwrite showroom-verified rates or create duplicates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 border border-[#A67C32]/50 bg-[#F2DDC3]/40 px-3 py-2 text-xs font-medium text-[#291811] cursor-pointer hover:border-[#650D16]">
              <Upload className="h-3.5 w-3.5 text-[#650D16]" />
              <span>{uploadedCsvText ? "CSV File Loaded" : "Optional Local CSV"}</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) setUploadedCsvText(await file.text());
                }}
                className="hidden"
              />
            </label>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                callRatesApi("preview_historical_csv", {
                  csvText: uploadedCsvText || undefined,
                })
              }
              className="inline-flex items-center gap-1.5 border border-[#650D16] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF] disabled:opacity-50"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview &amp; Validate CSV</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                callRatesApi("import_historical_csv", {
                  csvText: uploadedCsvText || undefined,
                })
              }
              className="inline-flex items-center gap-1.5 bg-[#650D16] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFF8EF] hover:bg-[#38090D] disabled:opacity-50"
            >
              <Database className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Import Historical CSV</span>
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="border border-[#A67C32]/30 bg-[#F2DDC3]/30 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
              Total Historical Records
            </p>
            <p className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-bold text-[#650D16]">
              {totalHistoryCount.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="border border-[#A67C32]/30 bg-[#F2DDC3]/30 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
              Earliest Recorded Date
            </p>
            <p className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-bold text-[#650D16]">
              {earliestHistoryDate || "—"}
            </p>
          </div>
          <div className="border border-[#A67C32]/30 bg-[#F2DDC3]/30 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
              Latest Recorded Date
            </p>
            <p className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-bold text-[#650D16]">
              {latestHistoryDate || "—"}
            </p>
          </div>
          <div className="border border-[#A67C32]/30 bg-[#F2DDC3]/30 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-[#A67C32]">
              Auto Synchronisation
            </p>
            <p className="mt-1 font-semibold text-[#650D16]">
              {settings.automation_enabled && settings.external_api_enabled
                ? "Active (15m IST)"
                : "Paused / Manual"}
            </p>
          </div>
        </div>

        {/* CSV Validation Preview Panel */}
        {csvPreview && (
          <div className="border border-[#D4AF37] bg-[#F2DDC3]/45 p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-[#650D16]">
                CSV Validation Preview ({csvPreview.licenseName}) — {csvPreview.earliestDate} to{" "}
                {csvPreview.latestDate}
              </p>
              <span className="text-[#291811]/75">
                {csvPreview.validRows}/{csvPreview.totalCsvRows} valid CSV rows •{" "}
                {csvPreview.invalidRows} invalid
              </span>
            </div>
            <p className="text-[#291811]/85">
              Ready to import <strong>{csvPreview.newRecordsToImport}</strong> new records •{" "}
              <strong>{csvPreview.duplicatesSkipped}</strong> duplicates detected &amp; skipped •{" "}
              <strong>{csvPreview.showroomPreserved}</strong> showroom/live records preserved.
            </p>
          </div>
        )}

        {/* Import Logs */}
        {importLogs.length > 0 && (
          <div className="space-y-2 text-xs">
            <h4 className="font-semibold uppercase tracking-wider text-[#A67C32]">
              Historical Import Logs ({importLogs.length})
            </h4>
            <div className="max-h-40 overflow-y-auto divide-y divide-[#A67C32]/15 border border-[#A67C32]/25 px-3">
              {importLogs.map((log) => (
                <div key={log.id} className="py-2 flex flex-wrap justify-between gap-2">
                  <span>
                    <strong className="uppercase text-[#650D16]">{log.status}</strong> •{" "}
                    {log.records_imported} imported, {log.duplicates_skipped} duplicates skipped,{" "}
                    {log.showroom_preserved} showroom/live preserved ({log.earliest_date} →{" "}
                    {log.latest_date})
                  </span>
                  <span className="text-[#291811]/60">
                    {new Date(log.created_at).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Historical Ledger */}
        <h3 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#650D16] pt-2">
          Recent Historical Audit Ledger (Latest {recentHistory.length} of {totalHistoryCount})
        </h3>
        <div className="max-h-64 overflow-y-auto overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#A67C32]/25 text-[#A67C32] uppercase">
              <tr>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Metal / Purity</th>
                <th className="py-2 pr-3">Per Gram</th>
                <th className="py-2 pr-3">Basis</th>
                <th className="py-2">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A67C32]/15">
              {recentHistory.map((h) => (
                <tr key={h.id}>
                  <td className="py-2 pr-3">{h.rate_date}</td>
                  <td className="py-2 pr-3 capitalize">
                    {h.metal_type} {h.purity}
                  </td>
                  <td className="py-2 pr-3 font-semibold text-[#650D16]">
                    ₹{Number(h.price_per_gram).toLocaleString("en-IN")}
                  </td>
                  <td className="py-2 pr-3">
                    {h.is_calculated ? "Calculated Ref." : "Recorded / Verified"}
                  </td>
                  <td className="py-2">{h.source_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
