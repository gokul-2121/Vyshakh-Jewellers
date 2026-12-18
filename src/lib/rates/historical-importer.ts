import crypto from "crypto";
import { getIstDateString } from "./validator.ts";
import type {
  HistoricalCsvPreview,
  MetalRateHistoryRecord,
} from "./types";

export const KERALAGOLDRATES_CSV_URL =
  "https://keralagoldrates.in/gold-rate-kerala.csv";
export const KERALAGOLDRATES_PAGE_URL =
  "https://keralagoldrates.in/gold-rate-history.html";
export const CC_BY_4_URL =
  "https://creativecommons.org/licenses/by/4.0/";
export const PONN_HOME_URL = "https://ponn.in/";

export interface ParsedCsvDailyRow {
  date: string;
  k22_per_gram: number;
  k22_per_pavan: number;
  k24_per_gram: number;
  k18_per_gram: number;
}

export interface ParsedCsvResult {
  totalDataRows: number;
  validRows: ParsedCsvDailyRow[];
  invalidRowErrors: string[];
  earliestDate: string | null;
  latestDate: string | null;
}

export function parseKeralaGoldRatesCsv(csvText: string): ParsedCsvResult {
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    throw new Error("CSV contains no data rows.");
  }

  const header = lines[0].toLowerCase().split(",").map((c) => c.trim());
  const dateIdx = header.indexOf("date");
  const k22gIdx = header.indexOf("22k_per_gram_inr");
  const k22pIdx = header.indexOf("22k_per_pavan_inr");
  const k24gIdx = header.indexOf("24k_per_gram_inr");
  const k18gIdx = header.indexOf("18k_per_gram_inr");

  if (dateIdx < 0 || k22gIdx < 0 || k22pIdx < 0 || k24gIdx < 0 || k18gIdx < 0) {
    throw new Error(
      "Unexpected CSV header. Expected: date,22k_per_gram_inr,22k_per_pavan_inr,24k_per_gram_inr,18k_per_gram_inr"
    );
  }

  const todayIst = getIstDateString();
  const validRows: ParsedCsvDailyRow[] = [];
  const invalidRowErrors: string[] = [];
  const seenDates = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    const date = cols[dateIdx] || "";
    const k22g = Number(cols[k22gIdx]);
    const k22p = Number(cols[k22pIdx]);
    const k24g = Number(cols[k24gIdx]);
    const k18g = Number(cols[k18gIdx]);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      invalidRowErrors.push(`Line ${i + 1}: invalid date "${date}"`);
      continue;
    }
    if (date > todayIst) {
      invalidRowErrors.push(`Line ${i + 1}: future date "${date}"`);
      continue;
    }
    if (seenDates.has(date)) {
      invalidRowErrors.push(`Line ${i + 1}: duplicate CSV date "${date}"`);
      continue;
    }

    if (
      !Number.isFinite(k22g) ||
      !Number.isFinite(k22p) ||
      !Number.isFinite(k24g) ||
      !Number.isFinite(k18g) ||
      k22g <= 0 ||
      k22p <= 0 ||
      k24g <= 0 ||
      k18g <= 0
    ) {
      invalidRowErrors.push(`Line ${i + 1}: non-positive price on ${date}`);
      continue;
    }

    if (k24g < k22g || k22g < k18g) {
      invalidRowErrors.push(`Line ${i + 1}: inconsistent karat hierarchy on ${date}`);
      continue;
    }

    if (Math.abs(k22p - k22g * 8) > 8) {
      invalidRowErrors.push(`Line ${i + 1}: 8g sovereign mismatch on ${date}`);
      continue;
    }

    seenDates.add(date);
    validRows.push({
      date,
      k22_per_gram: Number(k22g.toFixed(2)),
      k22_per_pavan: Number((k22g * 8).toFixed(2)),
      k24_per_gram: Number(k24g.toFixed(2)),
      k18_per_gram: Number(k18g.toFixed(2)),
    });
  }

  validRows.sort((a, b) => a.date.localeCompare(b.date));

  return {
    totalDataRows: lines.length - 1,
    validRows,
    invalidRowErrors,
    earliestDate: validRows[0]?.date ?? null,
    latestDate: validRows[validRows.length - 1]?.date ?? null,
  };
}

export async function fetchKeralaGoldRatesCsv(
  url = KERALAGOLDRATES_CSV_URL
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "text/csv,text/plain;q=0.9,*/*;q=0.8" },
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching KeralaGoldRates CSV`);
    }
    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}

export function expandCsvRowsToHistoryRecords(
  rows: ParsedCsvDailyRow[],
  importedAtIso: string
): MetalRateHistoryRecord[] {
  const records: MetalRateHistoryRecord[] = [];

  for (const row of rows) {
    const baseTimestamp = `${row.date}T12:00:00+05:30`;

    records.push({
      id: crypto.randomUUID(),
      metal_type: "gold",
      purity: "22K",
      price_per_gram: row.k22_per_gram,
      price_per_sovereign: row.k22_per_pavan,
      price_per_kg: null,
      currency: "INR",
      source_code: "keralagoldrates_in",
      source_name: "KeralaGoldRates.in (CC BY 4.0)",
      rate_date: row.date,
      source_updated_at: baseTimestamp,
      fetched_at: importedAtIso,
      approval_status: "approved",
      is_abnormal_change: false,
      pct_change_from_prev: null,
      publication_timestamp: baseTimestamp,
      is_manual_override: false,
      override_reason: null,
      override_expires_at: null,
      record_classification: "historical_backfill",
      is_calculated: false, // Recorded Kerala 22K market/AKGSMA rate
      imported_at: importedAtIso,
      license_name: "CC BY 4.0",
      notes: "Imported recorded 22K Kerala market rate (CC BY 4.0).",
      created_at: baseTimestamp,
    });

    records.push({
      id: crypto.randomUUID(),
      metal_type: "gold",
      purity: "24K",
      price_per_gram: row.k24_per_gram,
      price_per_sovereign: Number((row.k24_per_gram * 8).toFixed(2)),
      price_per_kg: null,
      currency: "INR",
      source_code: "keralagoldrates_in",
      source_name: "KeralaGoldRates.in (CC BY 4.0)",
      rate_date: row.date,
      source_updated_at: baseTimestamp,
      fetched_at: importedAtIso,
      approval_status: "approved",
      is_abnormal_change: false,
      pct_change_from_prev: null,
      publication_timestamp: baseTimestamp,
      is_manual_override: false,
      override_reason: null,
      override_expires_at: null,
      record_classification: "historical_backfill",
      is_calculated: true, // Calculated reference price from 22K
      imported_at: importedAtIso,
      license_name: "CC BY 4.0",
      notes: "Calculated 24K reference rate derived from recorded 22K rate (CC BY 4.0).",
      created_at: baseTimestamp,
    });

    records.push({
      id: crypto.randomUUID(),
      metal_type: "gold",
      purity: "18K",
      price_per_gram: row.k18_per_gram,
      price_per_sovereign: Number((row.k18_per_gram * 8).toFixed(2)),
      price_per_kg: null,
      currency: "INR",
      source_code: "keralagoldrates_in",
      source_name: "KeralaGoldRates.in (CC BY 4.0)",
      rate_date: row.date,
      source_updated_at: baseTimestamp,
      fetched_at: importedAtIso,
      approval_status: "approved",
      is_abnormal_change: false,
      pct_change_from_prev: null,
      publication_timestamp: baseTimestamp,
      is_manual_override: false,
      override_reason: null,
      override_expires_at: null,
      record_classification: "historical_backfill",
      is_calculated: true, // Calculated reference price from 22K
      imported_at: importedAtIso,
      license_name: "CC BY 4.0",
      notes: "Calculated 18K reference rate derived from recorded 22K rate (CC BY 4.0).",
      created_at: baseTimestamp,
    });
  }

  return records;
}

export function mergeHistoricalRecordsIdempotently(
  existingHistory: MetalRateHistoryRecord[],
  incomingRecords: MetalRateHistoryRecord[]
): {
  merged: MetalRateHistoryRecord[];
  importedCount: number;
  duplicatesSkipped: number;
  showroomPreserved: number;
} {
  // Index existing records by (metal_type, purity, rate_date)
  const existingByDatePurity = new Map<string, MetalRateHistoryRecord[]>();
  for (const rec of existingHistory) {
    const key = `${rec.metal_type}:${rec.purity}:${rec.rate_date}`;
    const arr = existingByDatePurity.get(key) || [];
    arr.push(rec);
    existingByDatePurity.set(key, arr);
  }

  const toAdd: MetalRateHistoryRecord[] = [];
  let duplicatesSkipped = 0;
  let showroomPreserved = 0;

  for (const inc of incomingRecords) {
    const key = `${inc.metal_type}:${inc.purity}:${inc.rate_date}`;
    const existingForDay = existingByDatePurity.get(key) || [];

    // Preserve genuine showroom overrides/verified records or live Ponn.in daily records
    const hasShowroomOrLive = existingForDay.some(
      (e) =>
        e.is_manual_override ||
        e.record_classification === "showroom_verified" ||
        e.source_code === "manual_admin" ||
        e.source_code === "ponn_in"
    );

    if (hasShowroomOrLive) {
      // Do not overwrite or pollute a day that already has showroom-verified or live Ponn.in rates
      // unless we specifically don't have a keralagoldrates_in entry? Even better: skip if already exists from same source OR preserve showroom/live
      const hasSameSource = existingForDay.some(
        (e) => e.source_code === inc.source_code
      );
      if (hasSameSource) {
        duplicatesSkipped += 1;
      } else {
        showroomPreserved += 1;
      }
      continue;
    }

    const exactDuplicate = existingForDay.some(
      (e) => e.source_code === inc.source_code
    );
    if (exactDuplicate) {
      duplicatesSkipped += 1;
      continue;
    }

    toAdd.push(inc);
    existingByDatePurity.set(key, [...existingForDay, inc]);
  }

  const merged = [...existingHistory, ...toAdd].sort((a, b) =>
    a.rate_date === b.rate_date
      ? b.created_at.localeCompare(a.created_at)
      : b.rate_date.localeCompare(a.rate_date)
  );

  return {
    merged,
    importedCount: toAdd.length,
    duplicatesSkipped,
    showroomPreserved,
  };
}

export function buildHistoricalPreview(
  parsed: ParsedCsvResult,
  existingHistory: MetalRateHistoryRecord[]
): HistoricalCsvPreview {
  const expanded = expandCsvRowsToHistoryRecords(
    parsed.validRows,
    new Date().toISOString()
  );
  const { importedCount, duplicatesSkipped, showroomPreserved } =
    mergeHistoricalRecordsIdempotently(existingHistory, expanded);

  return {
    sourceUrl: KERALAGOLDRATES_CSV_URL,
    licenseName: "CC BY 4.0",
    totalCsvRows: parsed.totalDataRows,
    validRows: parsed.validRows.length,
    invalidRows: parsed.invalidRowErrors.length,
    totalExpandedRecords: expanded.length,
    newRecordsToImport: importedCount,
    duplicatesSkipped,
    showroomPreserved,
    earliestDate: parsed.earliestDate,
    latestDate: parsed.latestDate,
    sampleRows: parsed.validRows.slice(-5).reverse(),
  };
}
