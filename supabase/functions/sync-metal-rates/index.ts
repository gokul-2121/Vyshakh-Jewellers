// Supabase Edge Function: sync-metal-rates
// Invoked every 15 minutes (8 AM - 9 PM IST) by pg_cron + pg_net.
// Keeps all credentials server-side inside Supabase Edge Secrets.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function getIstParts(now = new Date()) {
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
  const ist = new Date(istMs);
  const yyyy = ist.getUTCFullYear();
  const mm = String(ist.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(ist.getUTCDate()).padStart(2, "0");
  return {
    dateStr: `${yyyy}-${mm}-${dd}`,
    hour: ist.getUTCHours(),
    minute: ist.getUTCMinutes(),
  };
}

function isWithinIstWindow(now = new Date()): boolean {
  const { hour, minute } = getIstParts(now);
  if (hour >= 8 && hour < 21) return true;
  if (hour === 21 && minute === 0) return true;
  return false;
}

async function fetchPonnWithRetry(endpoint: string) {
  const maxAttempts = 3;
  let lastError = "Unknown error";
  let lastStatus: number | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(endpoint, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      clearTimeout(id);
      lastStatus = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();

      const rateDate = json?.rate_date || json?.date;
      if (
        !json ||
        (json.currency && String(json.currency).toUpperCase() !== "INR") ||
        typeof rateDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(rateDate) ||
        !json.updated_at ||
        Number.isNaN(Date.parse(json.updated_at)) ||
        !json.rates?.k22?.per_gram ||
        !json.rates?.k24?.per_gram
      ) {
        throw new Error("Invalid Ponn.in JSON schema");
      }

      json.rate_date = rateDate;

      if (json.consensus?.status?.toLowerCase() === "down") {
        throw new Error("Ponn.in consensus status reported down");
      }

      const k24 = Number(json.rates.k24.per_gram);
      const k22 = Number(json.rates.k22.per_gram);
      const k18 = json.rates.k18?.per_gram ? Number(json.rates.k18.per_gram) : null;

      if (k24 <= 0 || k22 <= 0 || (k18 !== null && k18 <= 0) || k24 < k22) {
        throw new Error("Invalid or inconsistent gold prices");
      }

      return { ok: true, status: res.status, attempts: attempt, json };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 500 * Math.pow(3, attempt - 1)));
      }
    }
  }
  return { ok: false, status: lastStatus, attempts: maxAttempts, error: lastError };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const cronSecret = Deno.env.get("CRON_SECRET");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");

  if (
    !token ||
    (cronSecret && token !== cronSecret && token !== serviceRoleKey)
  ) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: "Missing Supabase env" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey);
  const startedAt = Date.now();
  const body = await req.json().catch(() => ({}));
  const triggerType = body?.trigger === "manual_sync" ? "manual_sync" : "cron";

  const { data: settings } = await admin
    .from("metal_rate_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (!settings) {
    return new Response(JSON.stringify({ error: "Settings not initialized" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (!settings.external_api_enabled || settings.operating_mode === "manual_only") {
    await admin.from("metal_rate_sync_logs").insert({
      provider_code: settings.active_gold_provider,
      trigger_type: triggerType,
      status: "disabled",
      error_message: "External API disabled or Manual Mode active.",
      duration_ms: Date.now() - startedAt,
    });
    return new Response(JSON.stringify({ status: "disabled" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (triggerType === "cron" && (!settings.automation_enabled || !isWithinIstWindow())) {
    return new Response(JSON.stringify({ status: "skipped_window_or_paused" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { data: sourceRow } = await admin
    .from("metal_rate_sources")
    .select("*")
    .eq("code", settings.active_gold_provider)
    .single();

  const endpoint =
    sourceRow?.endpoint_url || "https://ponn.in/kerala_gold_rate_today.json";

  const fetched = await fetchPonnWithRetry(endpoint);
  const nowIso = new Date().toISOString();

  if (!fetched.ok) {
    const failures = (settings.consecutive_failures || 0) + 1;
    await admin
      .from("metal_rate_settings")
      .update({ last_sync_at: nowIso, consecutive_failures: failures })
      .eq("id", 1);

    await admin.from("metal_rate_sync_logs").insert({
      provider_code: settings.active_gold_provider,
      trigger_type: triggerType,
      status: "failed",
      http_status: fetched.status,
      attempt_count: fetched.attempts,
      error_message: fetched.error,
      duration_ms: Date.now() - startedAt,
    });

    return new Response(JSON.stringify({ ok: false, error: fetched.error }), {
      status: 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const json = fetched.json;
  const items = [
    { purity: "24K", price: Number(json.rates.k24.per_gram) },
    { purity: "22K", price: Number(json.rates.k22.per_gram) },
    ...(json.rates.k18?.per_gram
      ? [{ purity: "18K", price: Number(json.rates.k18.per_gram) }]
      : []),
  ];

  const { data: publishedRows } = await admin
    .from("published_metal_rates")
    .select("*")
    .eq("metal_type", "gold");

  const pubMap = new Map((publishedRows || []).map((r) => [r.purity, r]));
  let stored = 0;

  for (const item of items) {
    const existing = pubMap.get(item.purity);
    if (existing && json.rate_date < existing.rate_date) continue;

    const overrideActive =
      existing?.is_manual_override &&
      (!existing.override_expires_at ||
        new Date(existing.override_expires_at).getTime() > Date.now());

    const prevPrice = existing ? Number(existing.price_per_gram) : null;
    const pctChange =
      prevPrice && prevPrice > 0
        ? Number((((item.price - prevPrice) / prevPrice) * 100).toFixed(3))
        : null;
    const isAbnormal =
      pctChange !== null &&
      Math.abs(pctChange) >= Number(settings.abnormal_change_threshold_pct);

    const status = isAbnormal
      ? "pending_abnormal"
      : settings.operating_mode === "auto_publish" && !overrideActive
      ? "auto_published"
      : "pending";

    const { data: hist, error: histErr } = await admin
      .from("metal_rate_history")
      .insert({
        metal_type: "gold",
        purity: item.purity,
        price_per_gram: item.price,
        currency: "INR",
        source_code: settings.active_gold_provider,
        source_name: sourceRow?.name || "Ponn.in Kerala Gold Reference",
        rate_date: json.rate_date,
        source_updated_at: json.updated_at,
        fetched_at: nowIso,
        approval_status: status,
        is_abnormal_change: isAbnormal,
        pct_change_from_prev: pctChange,
        publication_timestamp: status === "auto_published" ? nowIso : null,
      })
      .select("id")
      .single();

    if (!histErr && hist) {
      stored += 1;
      if (status === "auto_published" && !overrideActive) {
        await admin.from("published_metal_rates").upsert(
          {
            metal_type: "gold",
            purity: item.purity,
            price_per_gram: item.price,
            currency: "INR",
            source_code: settings.active_gold_provider,
            source_name: sourceRow?.name || "Ponn.in Kerala Gold Reference",
            rate_date: json.rate_date,
            source_updated_at: json.updated_at,
            fetched_at: nowIso,
            approval_status: "auto_published",
            publication_timestamp: nowIso,
            is_manual_override: false,
            history_id: hist.id,
          },
          { onConflict: "metal_type,purity" }
        );
      }
    }
  }

  await admin
    .from("metal_rate_settings")
    .update({ last_sync_at: nowIso, last_success_at: nowIso, consecutive_failures: 0 })
    .eq("id", 1);

  await admin.from("metal_rate_sync_logs").insert({
    provider_code: settings.active_gold_provider,
    trigger_type: triggerType,
    status: stored > 0 ? "success" : "no_change",
    http_status: fetched.status,
    attempt_count: fetched.attempts,
    records_fetched: items.length,
    records_stored: stored,
    duration_ms: Date.now() - startedAt,
  });

  return new Response(JSON.stringify({ ok: true, stored }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
