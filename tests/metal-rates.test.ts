import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parsePonnPayload } from "../src/lib/rates/providers/ponn.ts";
import {
  expandCsvRowsToHistoryRecords,
  mergeHistoricalRecordsIdempotently,
  parseKeralaGoldRatesCsv,
} from "../src/lib/rates/historical-importer.ts";
import {
  evaluateStaleRate,
  isManualOverrideActive,
  isWithinIstSyncWindow,
  validateIncomingRate,
} from "../src/lib/rates/validator.ts";
import type { PublishedMetalRateRecord } from "../src/lib/rates/types.ts";

describe("Ponn.in Rate Provider Parser", () => {
  it("parses live Kerala gold rates schema (rate_date, updated_at, k22/k24/k18) and 8g sovereign", () => {
    const sample = {
      schema_version: 1,
      currency: "INR",
      region: "Kerala",
      timezone: "Asia/Kolkata",
      grams_per_pavan: 8,
      rate_date: "2026-12-18",
      updated_at: "2026-12-18T09:23:06+05:30",
      rates: {
        k22: { per_gram: 11675, per_pavan: 93400 },
        k24: { per_gram: 12742, per_pavan: 101936 },
        k18: { per_gram: 9560, per_pavan: 76480 },
      },
    };

    const { items } = parsePonnPayload(sample);
    assert.equal(items.length, 3);
    const k22 = items.find((i) => i.purity === "22K");
    assert.ok(k22);
    assert.equal(k22.price_per_gram, 11675);
    assert.equal(k22.price_per_sovereign, 93400);
    assert.equal(k22.rate_date, "2026-12-18");
    assert.equal(k22.currency, "INR");
    // Ensure silver is never fabricated from Ponn.in
    assert.equal(items.some((i) => i.metal_type === "silver"), false);
  });

  it("rejects non-INR currencies", () => {
    const bad = {
      currency: "USD",
      rate_date: "2026-12-18",
      updated_at: "2026-12-18T09:23:06+05:30",
      rates: {
        k22: { per_gram: 100 },
        k24: { per_gram: 110 },
      },
    };
    assert.throws(() => parsePonnPayload(bad));
  });

  it("rejects zero or negative gold prices", () => {
    const bad = {
      updated_at: "2026-12-18T04:01:52Z",
      date: "2026-12-18",
      rates: {
        k22: { purity: "22K (916)", per_gram: 0 },
        k24: { purity: "24K (Pure)", per_gram: -100 },
      },
    };
    assert.throws(() => parsePonnPayload(bad));
  });

  it("rejects inconsistent karat hierarchy (24K < 22K)", () => {
    const bad = {
      updated_at: "2026-12-18T04:01:52Z",
      date: "2026-12-18",
      rates: {
        k22: { purity: "22K (916)", per_gram: 13000 },
        k24: { purity: "24K (Pure)", per_gram: 12000 },
      },
    };
    assert.throws(() => parsePonnPayload(bad));
  });
});

describe("Rate Validator, Stale Detection & Override Priority", () => {
  const existing22k: PublishedMetalRateRecord = {
    id: "r1",
    metal_type: "gold",
    purity: "22K",
    price_per_gram: 8000,
    price_per_sovereign: 64000,
    price_per_kg: null,
    currency: "INR",
    source_code: "ponn_in",
    source_name: "Ponn.in",
    rate_date: "2026-12-18",
    source_updated_at: "2026-12-18T04:00:00Z",
    fetched_at: "2026-12-18T04:05:00Z",
    approval_status: "approved",
    publication_timestamp: "2026-12-18T04:06:00Z",
    is_manual_override: false,
    override_reason: null,
    override_expires_at: null,
  };

  it("rejects older rate_date than currently published rate", () => {
    const outcome = validateIncomingRate(
      {
        metal_type: "gold",
        purity: "22K",
        price_per_gram: 7950,
        price_per_sovereign: 63600,
        price_per_kg: null,
        currency: "INR",
        rate_date: "2026-12-17",
        source_updated_at: "2026-12-17T04:00:00Z",
        source_code: "ponn_in",
        source_name: "Ponn.in",
      },
      existing22k,
      3.0,
      new Date("2026-12-18T05:00:00Z")
    );
    assert.equal(outcome.valid, false);
  });

  it("flags abnormal price movement above threshold", () => {
    const outcome = validateIncomingRate(
      {
        metal_type: "gold",
        purity: "22K",
        price_per_gram: 8500, // +6.25%
        price_per_sovereign: 68000,
        price_per_kg: null,
        currency: "INR",
        rate_date: "2026-12-18",
        source_updated_at: "2026-12-18T06:00:00Z",
        source_code: "ponn_in",
        source_name: "Ponn.in",
      },
      existing22k,
      3.0,
      new Date("2026-12-18T06:05:00Z")
    );
    assert.equal(outcome.valid, true);
    assert.equal(outcome.isAbnormal, true);
    assert.equal(outcome.pctChange, 6.25);
  });

  it("enforces manual override priority until expiry", () => {
    const activeOverride = {
      is_manual_override: true,
      override_expires_at: "2026-12-18T12:00:00Z",
    };
    assert.equal(
      isManualOverrideActive(activeOverride, new Date("2026-12-18T10:00:00Z")),
      true
    );
    assert.equal(
      isManualOverrideActive(activeOverride, new Date("2026-12-18T13:00:00Z")),
      false
    );
  });

  it("detects stale rates from previous days", () => {
    const res = evaluateStaleRate(
      "2026-12-17",
      "2026-12-17T05:00:00Z",
      24,
      new Date("2026-12-18T06:00:00Z")
    );
    assert.equal(res.isStale, true);
  });

  it("enforces 8 AM - 9 PM IST window", () => {
    // 09:00 IST = 03:30 UTC
    assert.equal(isWithinIstSyncWindow(new Date("2026-12-18T03:30:00Z")), true);
    // 22:00 IST = 16:30 UTC
    assert.equal(isWithinIstSyncWindow(new Date("2026-12-18T16:30:00Z")), false);
  });
});

describe("KeralaGoldRates.in Historical CSV Importer", () => {
  const sampleCsv = [
    "date,22k_per_gram_inr,22k_per_pavan_inr,24k_per_gram_inr,18k_per_gram_inr",
    "2026-12-16,11710,93680,12775,9581",
    "2026-12-17,11700,93600,12764,9573",
    "2026-12-18,11675,93400,12736,9552",
    "bad-date,0,0,0,0",
  ].join("\n");

  it("validates CSV rows and distinguishes recorded 22K vs calculated 24K/18K", () => {
    const parsed = parseKeralaGoldRatesCsv(sampleCsv);
    assert.equal(parsed.validRows.length, 3);
    assert.equal(parsed.invalidRowErrors.length, 1);
    assert.equal(parsed.earliestDate, "2026-12-16");
    assert.equal(parsed.latestDate, "2026-12-18");

    const expanded = expandCsvRowsToHistoryRecords(
      parsed.validRows,
      "2026-12-18T11:00:00Z"
    );
    assert.equal(expanded.length, 9);
    const k22 = expanded.find((r) => r.rate_date === "2026-12-16" && r.purity === "22K");
    const k24 = expanded.find((r) => r.rate_date === "2026-12-16" && r.purity === "24K");
    assert.equal(k22?.is_calculated, false);
    assert.equal(k24?.is_calculated, true);
  });

  it("is idempotent (prevents duplicates) and preserves showroom/Ponn.in records", () => {
    const parsed = parseKeralaGoldRatesCsv(sampleCsv);
    const expanded = expandCsvRowsToHistoryRecords(
      parsed.validRows,
      "2026-12-18T11:00:00Z"
    );

    const existingShowroomAndPonn = [
      {
        ...expanded[0],
        id: "showroom-1",
        rate_date: "2026-12-17",
        purity: "22K" as const,
        price_per_gram: 11750,
        source_code: "manual_admin",
        source_name: "Store Owner Manual Override",
        is_manual_override: true,
        record_classification: "showroom_verified" as const,
      },
      {
        ...expanded[0],
        id: "ponn-1",
        rate_date: "2026-12-18",
        purity: "24K" as const,
        price_per_gram: 12742,
        source_code: "ponn_in",
        source_name: "Ponn.in Kerala Gold Reference",
        is_manual_override: false,
        record_classification: "external_reference" as const,
      },
    ];

    const firstPass = mergeHistoricalRecordsIdempotently(
      existingShowroomAndPonn,
      expanded
    );
    assert.equal(firstPass.importedCount, 7);
    assert.equal(firstPass.showroomPreserved, 2);
    assert.equal(firstPass.duplicatesSkipped, 0);

    // Re-running import must skip all 7 newly imported rows and preserve the 2 showroom/live rows
    const secondPass = mergeHistoricalRecordsIdempotently(
      firstPass.merged,
      expanded
    );
    assert.equal(secondPass.importedCount, 0);
    assert.equal(secondPass.duplicatesSkipped, 7);
    assert.equal(secondPass.showroomPreserved, 2);
  });
});
