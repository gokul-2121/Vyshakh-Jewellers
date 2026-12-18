import fs from "fs/promises";
import os from "os";
import path from "path";
import crypto from "crypto";
import { getRateProvider } from "./providers";
import {
  buildHistoricalPreview,
  expandCsvRowsToHistoryRecords,
  fetchKeralaGoldRatesCsv,
  KERALAGOLDRATES_CSV_URL,
  mergeHistoricalRecordsIdempotently,
  parseKeralaGoldRatesCsv,
} from "./historical-importer";
import {
  evaluateStaleRate,
  isManualOverrideActive,
  validateIncomingRate,
} from "./validator";
import type {
  CentralPublishedRateBundle,
  HistoricalCsvPreview,
  HistoricalImportLogRecord,
  MetalRateHistoryRecord,
  MetalRateSettings,
  MetalRateSyncLogRecord,
  PublishedMetalRateRecord,
} from "./types";

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const CACHE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "vyshakh-rates")
  : path.join(process.cwd(), "data");
const CACHE_FILE = path.join(CACHE_DIR, "metal-rates-cache.json");

export const REFERENCE_DISCLAIMER =
  "Rates are indicative and subject to market fluctuations. Final jewellery prices are confirmed at the showroom.";

interface LocalRateStoreState {
  settings: MetalRateSettings;
  published: PublishedMetalRateRecord[];
  history: MetalRateHistoryRecord[];
  syncLogs: MetalRateSyncLogRecord[];
  importLogs: HistoricalImportLogRecord[];
  historicalBackfillDone: boolean;
}

const DEFAULT_LOCAL_SETTINGS: MetalRateSettings = {
  operating_mode: "auto_publish",
  automation_enabled: true,
  external_api_enabled: true,
  active_gold_provider: "ponn_in",
  active_silver_provider: null,
  abnormal_change_threshold_pct: 5.0,
  stale_after_hours: 24,
  consecutive_failure_alert_threshold: 3,
  notify_on_daily_rate: false,
  notify_on_intraday_change: true,
  notify_on_pending_approval: true,
  notify_on_api_failure: true,
  notify_on_abnormal_movement: true,
  notification_email: null,
  whatsapp_alert_number: null,
  last_sync_at: null,
  last_success_at: null,
  consecutive_failures: 0,
  reference_disclaimer: REFERENCE_DISCLAIMER,
};

let memoryState: LocalRateStoreState | null = null;
let inFlightSync: Promise<LocalRateStoreState> | null = null;

async function readStoreFromDisk(): Promise<LocalRateStoreState> {
  if (memoryState) return memoryState;
  try {
    const raw = await fs.readFile(CACHE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalRateStoreState>;
    memoryState = {
      settings: { ...DEFAULT_LOCAL_SETTINGS, ...(parsed.settings || {}) },
      published: Array.isArray(parsed.published) ? parsed.published : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      syncLogs: Array.isArray(parsed.syncLogs) ? parsed.syncLogs : [],
      importLogs: Array.isArray(parsed.importLogs) ? parsed.importLogs : [],
      historicalBackfillDone: Boolean(parsed.historicalBackfillDone),
    };
    return memoryState;
  } catch {
    memoryState = {
      settings: { ...DEFAULT_LOCAL_SETTINGS },
      published: [],
      history: [],
      syncLogs: [],
      importLogs: [],
      historicalBackfillDone: false,
    };
    return memoryState;
  }
}

async function writeStoreToDisk(state: LocalRateStoreState): Promise<void> {
  memoryState = state;
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(CACHE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Read-only filesystem fallback: memoryState still caches for the process lifetime
  }
}

async function performBackfillOnState(
  current: LocalRateStoreState,
  csvTextOverride?: string
): Promise<{
  state: LocalRateStoreState;
  importedCount: number;
  duplicatesSkipped: number;
  showroomPreserved: number;
  invalidRows: number;
  earliestDate: string | null;
  latestDate: string | null;
  totalCsvRows: number;
}> {
  const csvText = csvTextOverride || (await fetchKeralaGoldRatesCsv());
  const parsed = parseKeralaGoldRatesCsv(csvText);
  const nowIso = new Date().toISOString();
  const expanded = expandCsvRowsToHistoryRecords(parsed.validRows, nowIso);
  const { merged, importedCount, duplicatesSkipped, showroomPreserved } =
    mergeHistoricalRecordsIdempotently(current.history, expanded);

  current.history = merged.slice(0, 10000);
  current.historicalBackfillDone = true;
  current.importLogs = [
    {
      id: crypto.randomUUID(),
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
      status: "completed" as const,
      notes: "Idempotent historical reference backfill (22K recorded; 24K & 18K calculated).",
      created_at: nowIso,
    },
    ...current.importLogs,
  ].slice(0, 50);

  return {
    state: current,
    importedCount,
    duplicatesSkipped,
    showroomPreserved,
    invalidRows: parsed.invalidRowErrors.length,
    earliestDate: parsed.earliestDate,
    latestDate: parsed.latestDate,
    totalCsvRows: parsed.totalDataRows,
  };
}

export async function syncLocalRateStore(force = false): Promise<LocalRateStoreState> {
  const state = await readStoreFromDisk();

  if (!state.settings.external_api_enabled || state.settings.operating_mode === "manual_only") {
    return state;
  }

  const lastSyncMs = state.settings.last_sync_at
    ? new Date(state.settings.last_sync_at).getTime()
    : 0;
  const hasGoldRates = state.published.some((p) => p.metal_type === "gold");
  const isFresh =
    hasGoldRates &&
    state.historicalBackfillDone &&
    Date.now() - lastSyncMs < CACHE_TTL_MS;

  if (!force && isFresh) {
    return state;
  }

  if (inFlightSync) {
    return inFlightSync;
  }

  inFlightSync = (async () => {
    const startedAt = Date.now();
    const current = await readStoreFromDisk();
    const provider = getRateProvider(current.settings.active_gold_provider);
    if (!provider) return current;

    // Only fetch live Ponn.in if forced, stale, or missing gold rates
    const shouldFetchPonn =
      force || !hasGoldRates || Date.now() - lastSyncMs >= CACHE_TTL_MS;

    if (shouldFetchPonn) {
      const result = await provider.fetchLatestRates();
      const nowIso = new Date().toISOString();

      if (!result.ok) {
        current.settings.last_sync_at = nowIso;
        current.settings.consecutive_failures += 1;
        current.syncLogs = [
          {
            id: crypto.randomUUID(),
            provider_code: provider.code,
            trigger_type: force ? ("manual_sync" as const) : ("cron" as const),
            status: "failed",
            http_status: result.http_status ?? null,
            attempt_count: result.attempts,
            records_fetched: 0,
            records_stored: 0,
            error_message: result.error || "Fetch failed",
            duration_ms: Date.now() - startedAt,
            notification_sent: false,
            created_at: nowIso,
          },
          ...current.syncLogs,
        ].slice(0, 50);
      } else {
        let stored = 0;
        for (const item of result.items) {
          const existingIdx = current.published.findIndex(
            (p) => p.metal_type === item.metal_type && p.purity === item.purity
          );
          const existing = existingIdx >= 0 ? current.published[existingIdx] : null;
          const validation = validateIncomingRate(
            item,
            existing,
            current.settings.abnormal_change_threshold_pct
          );
          if (!validation.valid) continue;

          const overrideActive = isManualOverrideActive(existing);
          const shouldAutoPublish =
            !overrideActive &&
            (!existing ||
              (current.settings.operating_mode === "auto_publish" &&
                !validation.isAbnormal));

          // Consistent daily snapshot & intraday deduplication policy:
          // Prevent duplicate record if same (metal, purity, rate_date, source_code, price_per_gram)
          const dup = current.history.some(
            (h) =>
              h.metal_type === item.metal_type &&
              h.purity === item.purity &&
              h.rate_date === item.rate_date &&
              h.source_code === item.source_code &&
              h.price_per_gram === item.price_per_gram
          );

          if (!dup) {
            const histId = crypto.randomUUID();
            const approvalStatus = validation.isAbnormal
              ? "pending_abnormal"
              : shouldAutoPublish
              ? "auto_published"
              : "pending";

            const histRecord: MetalRateHistoryRecord = {
              id: histId,
              metal_type: item.metal_type,
              purity: item.purity,
              price_per_gram: item.price_per_gram,
              price_per_sovereign: item.price_per_sovereign,
              price_per_kg: item.price_per_kg,
              currency: "INR",
              source_code: item.source_code,
              source_name: item.source_name,
              rate_date: item.rate_date,
              source_updated_at: item.source_updated_at,
              fetched_at: nowIso,
              approval_status: approvalStatus,
              is_abnormal_change: validation.isAbnormal,
              pct_change_from_prev: validation.pctChange,
              publication_timestamp: shouldAutoPublish
                ? item.source_updated_at || nowIso
                : null,
              is_manual_override: false,
              override_reason: null,
              override_expires_at: null,
              record_classification: "external_reference",
              is_calculated: false,
              imported_at: null,
              license_name: null,
              notes: null,
              created_at: item.source_updated_at || nowIso,
            };
            current.history = [histRecord, ...current.history].slice(0, 10000);
            stored += 1;

            if (shouldAutoPublish) {
              const pubRecord: PublishedMetalRateRecord = {
                id: existing?.id || crypto.randomUUID(),
                metal_type: item.metal_type,
                purity: item.purity,
                price_per_gram: item.price_per_gram,
                price_per_sovereign: item.price_per_sovereign,
                price_per_kg: item.price_per_kg,
                currency: "INR",
                source_code: item.source_code,
                source_name: item.source_name,
                rate_date: item.rate_date,
                source_updated_at: item.source_updated_at,
                fetched_at: nowIso,
                approval_status: "auto_published",
                publication_timestamp: item.source_updated_at || nowIso,
                is_manual_override: false,
                override_reason: null,
                override_expires_at: null,
              };
              if (existingIdx >= 0) {
                current.published[existingIdx] = pubRecord;
              } else {
                current.published.push(pubRecord);
              }
            }
          }
        }

        current.settings.last_sync_at = nowIso;
        current.settings.last_success_at = nowIso;
        current.settings.consecutive_failures = 0;
        current.syncLogs = [
          {
            id: crypto.randomUUID(),
            provider_code: provider.code,
            trigger_type: force ? ("manual_sync" as const) : ("cron" as const),
            status: stored > 0 ? "success" : "no_change",
            http_status: result.http_status ?? 200,
            attempt_count: result.attempts,
            records_fetched: result.items.length,
            records_stored: stored,
            error_message: null,
            duration_ms: Date.now() - startedAt,
            notification_sent: false,
            created_at: nowIso,
          },
          ...current.syncLogs,
        ].slice(0, 50);
      }
    }

    // One-time automatic backfill from KeralaGoldRates.in (CC BY 4.0) if not yet run
    if (!current.historicalBackfillDone) {
      try {
        await performBackfillOnState(current);
      } catch (err) {
        current.importLogs = [
          {
            id: crypto.randomUUID(),
            source_code: "keralagoldrates_in",
            source_url: KERALAGOLDRATES_CSV_URL,
            license_name: "CC BY 4.0",
            total_csv_rows: 0,
            records_imported: 0,
            duplicates_skipped: 0,
            showroom_preserved: 0,
            invalid_rows: 0,
            earliest_date: null,
            latest_date: null,
            status: "failed" as const,
            notes: err instanceof Error ? err.message : "Backfill fetch failed",
            created_at: new Date().toISOString(),
          },
          ...current.importLogs,
        ].slice(0, 50);
      }
    }

    await writeStoreToDisk(current);
    return current;
  })();

  try {
    return await inFlightSync;
  } finally {
    inFlightSync = null;
  }
}

export async function previewLocalHistoricalImport(
  csvTextOverride?: string
): Promise<HistoricalCsvPreview> {
  const state = await readStoreFromDisk();
  const csvText = csvTextOverride || (await fetchKeralaGoldRatesCsv());
  const parsed = parseKeralaGoldRatesCsv(csvText);
  return buildHistoricalPreview(parsed, state.history);
}

export async function commitLocalHistoricalImport(csvTextOverride?: string) {
  const state = await readStoreFromDisk();
  const res = await performBackfillOnState(state, csvTextOverride);
  await writeStoreToDisk(res.state);
  return {
    importedCount: res.importedCount,
    duplicatesSkipped: res.duplicatesSkipped,
    showroomPreserved: res.showroomPreserved,
    invalidRows: res.invalidRows,
    earliestDate: res.earliestDate,
    latestDate: res.latestDate,
    totalCsvRows: res.totalCsvRows,
  };
}

export async function getLocalHistoryStats() {
  const state = await syncLocalRateStore(false);
  const dates = state.history.map((h) => h.rate_date).sort();
  return {
    totalRecords: state.history.length,
    earliestDate: dates[0] ?? null,
    latestDate: dates[dates.length - 1] ?? null,
    importLogs: state.importLogs,
    syncLogs: state.syncLogs,
    settings: state.settings,
  };
}

export async function getLocalPublishedBundle(): Promise<CentralPublishedRateBundle> {
  const state = await syncLocalRateStore(false);
  const findRate = (metal: "gold" | "silver", purity: string) =>
    state.published.find((r) => r.metal_type === metal && r.purity === purity) || null;

  const gold24k = findRate("gold", "24K");
  const gold22k = findRate("gold", "22K");
  const gold18k = findRate("gold", "18K");
  const silver999 = findRate("silver", "999");

  const primary = gold22k || gold24k || silver999;
  const latestDate = primary?.rate_date || null;
  const latestPublishedAt =
    primary?.source_updated_at || primary?.publication_timestamp || null;
  const stale = evaluateStaleRate(
    latestDate,
    latestPublishedAt,
    state.settings.stale_after_hours
  );

  const sources = Array.from(new Set(state.published.map((r) => r.source_name)));

  return {
    gold24k,
    gold22k,
    gold18k,
    silver999,
    isStale: stale.isStale,
    staleReason: stale.staleReason,
    latestDate,
    latestPublishedAt,
    sourceSummary:
      sources.length > 0 ? sources.join(" • ") : "Pending Store Publication",
    disclaimer: REFERENCE_DISCLAIMER,
    hasAnyOverride: state.published.some((r) => r.is_manual_override),
  };
}

export async function getLocalApprovedHistory(
  days = 730
): Promise<MetalRateHistoryRecord[]> {
  const state = await syncLocalRateStore(false);
  const cutoff = new Date(Date.now() - days * 86400000)
    .toISOString()
    .split("T")[0];
  return state.history.filter(
    (h) =>
      ["approved", "auto_published", "manual_override"].includes(h.approval_status) &&
      h.rate_date >= cutoff
  );
}
