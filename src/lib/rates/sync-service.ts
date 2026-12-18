import { createAdminSupabase } from "@/lib/supabase/admin";
import { getRateProvider } from "./providers";
import { dispatchRateNotification } from "./notifications";
import {
  isManualOverrideActive,
  isWithinIstSyncWindow,
  validateIncomingRate,
} from "./validator";
import type {
  MetalRateSettings,
  PublishedMetalRateRecord,
} from "./types";

export interface SyncExecutionSummary {
  ok: boolean;
  status: string;
  recordsFetched: number;
  recordsStored: number;
  pendingCount: number;
  abnormalCount: number;
  publishedCount: number;
  message: string;
}

export async function executeMetalRateSync(options: {
  triggerType: "cron" | "manual_sync";
  forceOutsideWindow?: boolean;
}): Promise<SyncExecutionSummary> {
  const startedAt = Date.now();
  const admin = createAdminSupabase();
  if (!admin) {
    return {
      ok: false,
      status: "failed",
      recordsFetched: 0,
      recordsStored: 0,
      pendingCount: 0,
      abnormalCount: 0,
      publishedCount: 0,
      message: "Supabase service credentials are not configured.",
    };
  }

  const { data: settingsRow } = await admin
    .from("metal_rate_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (!settingsRow) {
    return {
      ok: false,
      status: "failed",
      recordsFetched: 0,
      recordsStored: 0,
      pendingCount: 0,
      abnormalCount: 0,
      publishedCount: 0,
      message: "metal_rate_settings row not found.",
    };
  }

  const settings = settingsRow as MetalRateSettings;

  // Check if external API or automation is disabled
  if (!settings.external_api_enabled || settings.operating_mode === "manual_only") {
    await admin.from("metal_rate_sync_logs").insert({
      provider_code: settings.active_gold_provider,
      trigger_type: options.triggerType,
      status: "disabled",
      records_fetched: 0,
      records_stored: 0,
      error_message: "External API integration disabled or operating in Manual Mode.",
      duration_ms: Date.now() - startedAt,
    });
    return {
      ok: true,
      status: "disabled",
      recordsFetched: 0,
      recordsStored: 0,
      pendingCount: 0,
      abnormalCount: 0,
      publishedCount: 0,
      message: "External API integration is disabled or set to Manual Mode.",
    };
  }

  if (options.triggerType === "cron" && !settings.automation_enabled) {
    await admin.from("metal_rate_sync_logs").insert({
      provider_code: settings.active_gold_provider,
      trigger_type: "cron",
      status: "disabled",
      records_fetched: 0,
      records_stored: 0,
      error_message: "Scheduled automation is paused by administrator.",
      duration_ms: Date.now() - startedAt,
    });
    return {
      ok: true,
      status: "disabled",
      recordsFetched: 0,
      recordsStored: 0,
      pendingCount: 0,
      abnormalCount: 0,
      publishedCount: 0,
      message: "Scheduled automation is paused.",
    };
  }

  if (
    options.triggerType === "cron" &&
    !options.forceOutsideWindow &&
    !isWithinIstSyncWindow()
  ) {
    return {
      ok: true,
      status: "disabled",
      recordsFetched: 0,
      recordsStored: 0,
      pendingCount: 0,
      abnormalCount: 0,
      publishedCount: 0,
      message: "Outside 8:00 AM – 9:00 PM IST active sync window.",
    };
  }

  const provider = getRateProvider(settings.active_gold_provider);
  if (!provider) {
    return {
      ok: false,
      status: "failed",
      recordsFetched: 0,
      recordsStored: 0,
      pendingCount: 0,
      abnormalCount: 0,
      publishedCount: 0,
      message: `Unsupported provider: ${settings.active_gold_provider}`,
    };
  }

  const fetchResult = await provider.fetchLatestRates();
  const nowIso = new Date().toISOString();

  if (!fetchResult.ok) {
    const nextFailures = (settings.consecutive_failures || 0) + 1;
    let notified = false;
    if (nextFailures >= settings.consecutive_failure_alert_threshold) {
      notified = await dispatchRateNotification(
        settings,
        "api_failure",
        `Rate Provider Failure (${nextFailures} consecutive errors)`,
        `Provider ${provider.name} failed during ${options.triggerType} sync.\nError: ${fetchResult.error}\nLast successful sync: ${settings.last_success_at || "Never"}`
      );
    }

    await admin
      .from("metal_rate_settings")
      .update({
        last_sync_at: nowIso,
        consecutive_failures: nextFailures,
      })
      .eq("id", 1);

    await admin.from("metal_rate_sync_logs").insert({
      provider_code: provider.code,
      trigger_type: options.triggerType,
      status: "failed",
      http_status: fetchResult.http_status ?? null,
      attempt_count: fetchResult.attempts,
      records_fetched: 0,
      records_stored: 0,
      error_message: fetchResult.error || "Fetch failed",
      duration_ms: Date.now() - startedAt,
      notification_sent: notified,
    });

    return {
      ok: false,
      status: "failed",
      recordsFetched: 0,
      recordsStored: 0,
      pendingCount: 0,
      abnormalCount: 0,
      publishedCount: 0,
      message: fetchResult.error || "Rate provider request failed.",
    };
  }

  // Fetch current published rates for validation & override check
  const { data: publishedRows } = await admin
    .from("published_metal_rates")
    .select("*");
  const publishedMap = new Map<string, PublishedMetalRateRecord>();
  for (const row of (publishedRows || []) as PublishedMetalRateRecord[]) {
    publishedMap.set(`${row.metal_type}:${row.purity}`, row);
  }

  let storedCount = 0;
  let pendingCount = 0;
  let abnormalCount = 0;
  let publishedCount = 0;
  let skippedOverride = 0;

  for (const item of fetchResult.items) {
    const key = `${item.metal_type}:${item.purity}`;
    const existing = publishedMap.get(key) || null;
    const validation = validateIncomingRate(
      item,
      existing,
      Number(settings.abnormal_change_threshold_pct)
    );

    if (!validation.valid) {
      continue;
    }

    // Deduplicate against history
    const { data: dupCheck } = await admin
      .from("metal_rate_history")
      .select("id")
      .eq("metal_type", item.metal_type)
      .eq("purity", item.purity)
      .eq("rate_date", item.rate_date)
      .eq("source_code", item.source_code)
      .eq("price_per_gram", item.price_per_gram)
      .limit(1);

    if (dupCheck && dupCheck.length > 0 && !validation.isChanged) {
      continue;
    }

    const overrideActive = isManualOverrideActive(existing);
    let approvalStatus:
      | "pending"
      | "pending_abnormal"
      | "auto_published" = "pending";

    if (validation.isAbnormal) {
      approvalStatus = "pending_abnormal";
      abnormalCount += 1;
    } else if (settings.operating_mode === "auto_publish" && !overrideActive) {
      approvalStatus = "auto_published";
    } else {
      approvalStatus = "pending";
      pendingCount += 1;
    }

    const { data: insertedHistory, error: histErr } = await admin
      .from("metal_rate_history")
      .insert({
        metal_type: item.metal_type,
        purity: item.purity,
        price_per_gram: item.price_per_gram,
        currency: item.currency,
        source_code: item.source_code,
        source_name: item.source_name,
        rate_date: item.rate_date,
        source_updated_at: item.source_updated_at,
        fetched_at: nowIso,
        approval_status: approvalStatus,
        is_abnormal_change: validation.isAbnormal,
        pct_change_from_prev: validation.pctChange,
        publication_timestamp:
          approvalStatus === "auto_published" ? nowIso : null,
        payload_hash: fetchResult.raw_hash || null,
        notes: overrideActive
          ? "Fetched while manual override active; stored in history without overwriting showroom override."
          : null,
      })
      .select("id")
      .single();

    if (!histErr && insertedHistory) {
      storedCount += 1;
      if (overrideActive) {
        skippedOverride += 1;
      } else if (approvalStatus === "auto_published") {
        await admin.from("published_metal_rates").upsert(
          {
            metal_type: item.metal_type,
            purity: item.purity,
            price_per_gram: item.price_per_gram,
            currency: item.currency,
            source_code: item.source_code,
            source_name: item.source_name,
            rate_date: item.rate_date,
            source_updated_at: item.source_updated_at,
            fetched_at: nowIso,
            approval_status: "auto_published",
            publication_timestamp: nowIso,
            is_manual_override: false,
            override_reason: null,
            override_expires_at: null,
            history_id: insertedHistory.id,
          },
          { onConflict: "metal_type,purity" }
        );
        publishedCount += 1;
      }
    }
  }

  let notified = false;
  if (abnormalCount > 0) {
    notified = await dispatchRateNotification(
      settings,
      "abnormal_movement",
      "Abnormal Gold Rate Movement Detected — Approval Required",
      `${abnormalCount} fetched rate(s) exceeded the ±${settings.abnormal_change_threshold_pct}% threshold. Review and approve in the Admin Dashboard before publishing.`
    );
  } else if (pendingCount > 0) {
    notified = await dispatchRateNotification(
      settings,
      "pending_approval",
      "New Fetched Gold Rates Pending Approval",
      `${pendingCount} updated rate(s) from ${provider.name} are awaiting administrator approval.`
    );
  } else if (publishedCount > 0) {
    notified = await dispatchRateNotification(
      settings,
      "new_daily_rate",
      "Daily Gold Rates Auto-Published",
      `Published ${publishedCount} rate update(s) from ${provider.name}.`
    );
  }

  const finalStatus =
    abnormalCount > 0
      ? "abnormal_flagged"
      : pendingCount > 0
      ? "pending_approval"
      : publishedCount > 0
      ? "success"
      : skippedOverride > 0
      ? "skipped_override"
      : "no_change";

  await admin
    .from("metal_rate_settings")
    .update({
      last_sync_at: nowIso,
      last_success_at: nowIso,
      consecutive_failures: 0,
    })
    .eq("id", 1);

  await admin.from("metal_rate_sync_logs").insert({
    provider_code: provider.code,
    trigger_type: options.triggerType,
    status: finalStatus,
    http_status: fetchResult.http_status ?? 200,
    attempt_count: fetchResult.attempts,
    records_fetched: fetchResult.items.length,
    records_stored: storedCount,
    duration_ms: Date.now() - startedAt,
    notification_sent: notified,
  });

  return {
    ok: true,
    status: finalStatus,
    recordsFetched: fetchResult.items.length,
    recordsStored: storedCount,
    pendingCount,
    abnormalCount,
    publishedCount,
    message: `Sync completed (${finalStatus}): ${fetchResult.items.length} fetched, ${storedCount} stored, ${publishedCount} published.`,
  };
}
