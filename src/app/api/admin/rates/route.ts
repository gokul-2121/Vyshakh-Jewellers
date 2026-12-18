import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { executeMetalRateSync } from "@/lib/rates/sync-service";
import {
  buildHistoricalPreview,
  expandCsvRowsToHistoryRecords,
  fetchKeralaGoldRatesCsv,
  KERALAGOLDRATES_CSV_URL,
  mergeHistoricalRecordsIdempotently,
  parseKeralaGoldRatesCsv,
} from "@/lib/rates/historical-importer";
import {
  commitLocalHistoricalImport,
  previewLocalHistoricalImport,
} from "@/lib/rates/local-store";
import type { MetalRateHistoryRecord } from "@/lib/rates/types";

const manualOverrideSchema = z.object({
  gold_24k_per_gram: z.number().positive().optional(),
  gold_22k_per_gram: z.number().positive().optional(),
  gold_18k_per_gram: z.number().positive().optional(),
  silver_per_gram: z.number().positive().optional(),
  rate_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  override_reason: z.string().trim().min(3).max(300),
  override_expires_at: z.string().optional().nullable(),
});

async function verifyAdmin() {
  const supabase = await createServerSupabase();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("id, role, is_active")
    .eq("id", user.id)
    .single();
  if (!profile || !profile.is_active) return null;
  return { supabase, profile };
}

export async function POST(req: NextRequest) {
  const ctx = await verifyAdmin();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminSupabase();

  try {
    const body = await req.json();
    const { action, payload } = body;

    // Historical CSV Preview & Import work seamlessly with Supabase OR local cache
    if (action === "preview_historical_csv") {
      const csvText = payload?.csvText ? String(payload.csvText) : undefined;
      if (!admin) {
        const preview = await previewLocalHistoricalImport(csvText);
        return NextResponse.json({ preview });
      }
      const rawCsv = csvText || (await fetchKeralaGoldRatesCsv());
      const parsed = parseKeralaGoldRatesCsv(rawCsv);
      const { data: existingRows } = await admin
        .from("metal_rate_history")
        .select("*");
      const preview = buildHistoricalPreview(
        parsed,
        (existingRows || []) as MetalRateHistoryRecord[]
      );
      return NextResponse.json({ preview });
    }

    if (action === "import_historical_csv") {
      const csvText = payload?.csvText ? String(payload.csvText) : undefined;
      if (!admin) {
        const res = await commitLocalHistoricalImport(csvText);
        return NextResponse.json({
          success: true,
          message: `Imported ${res.importedCount} records (${res.duplicatesSkipped} duplicates skipped, ${res.showroomPreserved} showroom/live records preserved).`,
          result: res,
        });
      }

      const rawCsv = csvText || (await fetchKeralaGoldRatesCsv());
      const parsed = parseKeralaGoldRatesCsv(rawCsv);
      const nowIso = new Date().toISOString();
      const expanded = expandCsvRowsToHistoryRecords(parsed.validRows, nowIso);
      const { data: existingRows } = await admin
        .from("metal_rate_history")
        .select("*");
      const { merged, importedCount, duplicatesSkipped, showroomPreserved } =
        mergeHistoricalRecordsIdempotently(
          (existingRows || []) as MetalRateHistoryRecord[],
          expanded
        );

      // Insert only newly added records
      const existingIds = new Set(
        ((existingRows || []) as MetalRateHistoryRecord[]).map((r) => r.id)
      );
      const toInsert = merged.filter((r) => !existingIds.has(r.id));

      if (toInsert.length > 0) {
        for (let i = 0; i < toInsert.length; i += 200) {
          const chunk = toInsert.slice(i, i + 200).map((r) => ({
            metal_type: r.metal_type,
            purity: r.purity,
            price_per_gram: r.price_per_gram,
            currency: r.currency,
            source_code: r.source_code,
            source_name: r.source_name,
            rate_date: r.rate_date,
            source_updated_at: r.source_updated_at,
            fetched_at: r.fetched_at,
            approval_status: "approved",
            is_abnormal_change: false,
            publication_timestamp: r.publication_timestamp,
            record_classification: "historical_backfill",
            is_calculated: Boolean(r.is_calculated),
            imported_at: r.imported_at,
            license_name: "CC BY 4.0",
            notes: r.notes,
          }));
          await admin.from("metal_rate_history").insert(chunk);
        }
      }

      await admin.from("metal_rate_import_logs").insert({
        source_code: "keralagoldrates_in",
        source_url: KERALAGOLDRATES_CSV_URL,
        license_name: "CC BY 4.0",
        total_csv_rows: parsed.totalDataRows,
        records_imported: importedCount,
        duplicates_skipped: duplicatesSkipped,
        showroom_preserved: showroomPreserved,
        invalid_rows: parsed.invalidRowErrors.length,
        earliest_date: parsed.earliestDate,
        latest_date: parsed.latestDate,
        status: "completed",
        notes: "Admin historical CSV backfill.",
        imported_by: ctx.profile.id,
      });

      return NextResponse.json({
        success: true,
        message: `Imported ${importedCount} records (${duplicatesSkipped} duplicates skipped, ${showroomPreserved} showroom/live records preserved).`,
      });
    }

    if (!admin) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY is required for this admin action." },
        { status: 503 }
      );
    }

    switch (action) {
      case "sync_now": {
        const result = await executeMetalRateSync({
          triggerType: "manual_sync",
          forceOutsideWindow: true,
        });
        return NextResponse.json(result, { status: result.ok ? 200 : 502 });
      }

      case "approve_history": {
        const historyId = String(payload?.historyId || "");
        const { data: row, error } = await admin
          .from("metal_rate_history")
          .select("*")
          .eq("id", historyId)
          .single();
        if (error || !row) {
          return NextResponse.json({ error: "History record not found" }, { status: 404 });
        }

        const nowIso = new Date().toISOString();
        await admin
          .from("metal_rate_history")
          .update({
            approval_status: "approved",
            approved_by: ctx.profile.id,
            publication_timestamp: nowIso,
          })
          .eq("id", historyId);

        await admin.from("published_metal_rates").upsert(
          {
            metal_type: row.metal_type,
            purity: row.purity,
            price_per_gram: row.price_per_gram,
            currency: "INR",
            source_code: row.source_code,
            source_name: row.source_name,
            rate_date: row.rate_date,
            source_updated_at: row.source_updated_at,
            fetched_at: row.fetched_at,
            approval_status: "approved",
            publication_timestamp: nowIso,
            is_manual_override: false,
            override_reason: null,
            override_expires_at: null,
            history_id: row.id,
            updated_by: ctx.profile.id,
          },
          { onConflict: "metal_type,purity" }
        );

        await admin.from("metal_rate_sync_logs").insert({
          provider_code: row.source_code,
          trigger_type: "admin_action",
          status: "success",
          records_stored: 1,
          error_message: `Administrator approved ${row.metal_type} ${row.purity} rate.`,
        });

        return NextResponse.json({ success: true });
      }

      case "reject_history": {
        const historyId = String(payload?.historyId || "");
        const { error } = await admin
          .from("metal_rate_history")
          .update({
            approval_status: "rejected",
            approved_by: ctx.profile.id,
            notes: payload?.reason || "Rejected by administrator",
          })
          .eq("id", historyId);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true });
      }

      case "manual_override": {
        const parsed = manualOverrideSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json(
            { error: parsed.error.issues[0]?.message || "Invalid override input" },
            { status: 400 }
          );
        }

        const d = parsed.data;
        const nowIso = new Date().toISOString();
        const expiresIso = d.override_expires_at
          ? new Date(d.override_expires_at).toISOString()
          : null;

        const entries: Array<{
          metal_type: "gold" | "silver";
          purity: "24K" | "22K" | "18K" | "999";
          price: number;
        }> = [];
        if (d.gold_24k_per_gram)
          entries.push({ metal_type: "gold", purity: "24K", price: d.gold_24k_per_gram });
        if (d.gold_22k_per_gram)
          entries.push({ metal_type: "gold", purity: "22K", price: d.gold_22k_per_gram });
        if (d.gold_18k_per_gram)
          entries.push({ metal_type: "gold", purity: "18K", price: d.gold_18k_per_gram });
        if (d.silver_per_gram)
          entries.push({ metal_type: "silver", purity: "999", price: d.silver_per_gram });

        if (entries.length === 0) {
          return NextResponse.json(
            { error: "Provide at least one gold or silver rate to publish." },
            { status: 400 }
          );
        }

        for (const entry of entries) {
          const { data: hist } = await admin
            .from("metal_rate_history")
            .insert({
              metal_type: entry.metal_type,
              purity: entry.purity,
              price_per_gram: entry.price,
              currency: "INR",
              source_code: "manual_admin",
              source_name: "Store Owner Manual Override",
              rate_date: d.rate_date,
              source_updated_at: nowIso,
              fetched_at: nowIso,
              approval_status: "manual_override",
              publication_timestamp: nowIso,
              approved_by: ctx.profile.id,
              is_manual_override: true,
              override_reason: d.override_reason,
              override_expires_at: expiresIso,
            })
            .select("id")
            .single();

          await admin.from("published_metal_rates").upsert(
            {
              metal_type: entry.metal_type,
              purity: entry.purity,
              price_per_gram: entry.price,
              currency: "INR",
              source_code: "manual_admin",
              source_name: "Store Owner Manual Override",
              rate_date: d.rate_date,
              source_updated_at: nowIso,
              fetched_at: nowIso,
              approval_status: "manual_override",
              publication_timestamp: nowIso,
              is_manual_override: true,
              override_reason: d.override_reason,
              override_expires_at: expiresIso,
              override_released_at: null,
              history_id: hist?.id || null,
              updated_by: ctx.profile.id,
            },
            { onConflict: "metal_type,purity" }
          );
        }

        await admin.from("metal_rate_sync_logs").insert({
          provider_code: "manual_admin",
          trigger_type: "admin_action",
          status: "success",
          records_stored: entries.length,
          error_message: `Manual override published: ${d.override_reason}`,
        });

        return NextResponse.json({ success: true });
      }

      case "release_override": {
        const nowIso = new Date().toISOString();
        await admin
          .from("published_metal_rates")
          .update({
            is_manual_override: false,
            override_released_at: nowIso,
            override_expires_at: null,
          })
          .eq("is_manual_override", true);

        await admin.from("metal_rate_sync_logs").insert({
          provider_code: "manual_admin",
          trigger_type: "admin_action",
          status: "success",
          error_message: "Administrator released manual rate overrides.",
        });
        return NextResponse.json({ success: true });
      }

      case "update_settings": {
        const { error } = await admin
          .from("metal_rate_settings")
          .update({
            operating_mode: payload.operating_mode,
            automation_enabled: Boolean(payload.automation_enabled),
            external_api_enabled: Boolean(payload.external_api_enabled),
            active_gold_provider: payload.active_gold_provider,
            abnormal_change_threshold_pct: Number(payload.abnormal_change_threshold_pct),
            stale_after_hours: Number(payload.stale_after_hours),
            consecutive_failure_alert_threshold: Number(
              payload.consecutive_failure_alert_threshold
            ),
            notify_on_daily_rate: Boolean(payload.notify_on_daily_rate),
            notify_on_intraday_change: Boolean(payload.notify_on_intraday_change),
            notify_on_pending_approval: Boolean(payload.notify_on_pending_approval),
            notify_on_api_failure: Boolean(payload.notify_on_api_failure),
            notify_on_abnormal_movement: Boolean(payload.notify_on_abnormal_movement),
            notification_email: payload.notification_email || null,
            whatsapp_alert_number: payload.whatsapp_alert_number || null,
            reference_disclaimer: payload.reference_disclaimer,
          })
          .eq("id", 1);

        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json({ error: "Unknown rate action" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
