import { z } from "zod";
import crypto from "crypto";
import type { FetchedMetalRateItem, MetalRateProvider, ProviderFetchResult } from "../types";

const ponnKaratSchema = z.object({
  purity: z.string().min(1).optional(),
  per_gram: z.number().finite().positive(),
  per_pavan: z.number().finite().positive().optional(),
});

export const ponnResponseSchema = z
  .object({
    schema_version: z.number().int().positive().optional(),
    currency: z.string().optional(),
    region: z.string().optional(),
    timezone: z.string().optional(),
    grams_per_pavan: z.number().positive().optional(),
    updated_at: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Invalid updated_at ISO timestamp",
    }),
    rate_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid YYYY-MM-DD rate_date")
      .optional(),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid YYYY-MM-DD date")
      .optional(),
    rates: z.object({
      k22: ponnKaratSchema,
      k24: ponnKaratSchema,
      k18: ponnKaratSchema.optional(),
    }),
    consensus: z
      .object({
        engines_audited: z.number().int().nonnegative().optional(),
        status: z.string().optional(),
      })
      .optional(),
    source: z.string().optional(),
  })
  .refine((data) => Boolean(data.rate_date || data.date), {
    message: "Missing rate_date in Ponn.in response",
  });

export function parsePonnPayload(
  rawJson: unknown,
  sourceCode = "ponn_in",
  sourceName = "Ponn.in Kerala Gold Reference"
): { items: FetchedMetalRateItem[]; rawHash: string } {
  const parsed = ponnResponseSchema.parse(rawJson);

  if (parsed.currency && parsed.currency.toUpperCase() !== "INR") {
    throw new Error(`Unexpected currency from Ponn.in: ${parsed.currency}`);
  }

  if (parsed.consensus?.status && parsed.consensus.status.toLowerCase() === "down") {
    throw new Error("Ponn.in consensus status reported down");
  }

  const rateDate = parsed.rate_date || parsed.date!;
  const gramsPerPavan = parsed.grams_per_pavan || 8;

  const g24 = parsed.rates.k24.per_gram;
  const g22 = parsed.rates.k22.per_gram;
  const g18 = parsed.rates.k18?.per_gram;

  // Purity hierarchy consistency check
  if (g24 < g22) {
    throw new Error(`Inconsistent gold rates: 24K (${g24}) < 22K (${g22})`);
  }
  if (g18 !== undefined && g22 < g18) {
    throw new Error(`Inconsistent gold rates: 22K (${g22}) < 18K (${g18})`);
  }

  const computePavan = (perGram: number, providedPavan?: number) => {
    if (
      providedPavan !== undefined &&
      Math.abs(providedPavan - perGram * gramsPerPavan) <= 8
    ) {
      return Number(providedPavan.toFixed(2));
    }
    return Number((perGram * 8).toFixed(2));
  };

  const items: FetchedMetalRateItem[] = [
    {
      metal_type: "gold",
      purity: "24K",
      price_per_gram: Number(g24.toFixed(2)),
      price_per_sovereign: computePavan(g24, parsed.rates.k24.per_pavan),
      price_per_kg: null,
      currency: "INR",
      rate_date: rateDate,
      source_updated_at: parsed.updated_at,
      source_code: sourceCode,
      source_name: sourceName,
    },
    {
      metal_type: "gold",
      purity: "22K",
      price_per_gram: Number(g22.toFixed(2)),
      price_per_sovereign: computePavan(g22, parsed.rates.k22.per_pavan),
      price_per_kg: null,
      currency: "INR",
      rate_date: rateDate,
      source_updated_at: parsed.updated_at,
      source_code: sourceCode,
      source_name: sourceName,
    },
  ];

  if (g18 !== undefined && g18 > 0) {
    items.push({
      metal_type: "gold",
      purity: "18K",
      price_per_gram: Number(g18.toFixed(2)),
      price_per_sovereign: computePavan(g18, parsed.rates.k18?.per_pavan),
      price_per_kg: null,
      currency: "INR",
      rate_date: rateDate,
      source_updated_at: parsed.updated_at,
      source_code: sourceCode,
      source_name: sourceName,
    });
  }

  // Note: Ponn.in does not provide silver rates; never fabricate silver prices.
  const rawHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(rawJson))
    .digest("hex");

  return { items, rawHash };
}

export class PonnInProvider implements MetalRateProvider {
  code = "ponn_in";
  name = "Ponn.in Kerala Gold Reference";
  supportsGold = true;
  supportsSilver = false;
  private endpoint: string;

  constructor(
    endpoint = process.env.PONN_RATE_API_URL ||
      "https://ponn.in/kerala_gold_rate_today.json"
  ) {
    this.endpoint = endpoint;
  }

  async fetchLatestRates(): Promise<ProviderFetchResult> {
    const maxAttempts = 3;
    let lastError = "Unknown fetch error";
    let lastStatus: number | undefined;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(this.endpoint, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        clearTimeout(timeout);
        lastStatus = res.status;

        if (!res.ok) {
          throw new Error(`HTTP ${res.status} from Ponn.in`);
        }

        const json = await res.json();
        const { items, rawHash } = parsePonnPayload(json, this.code, this.name);

        return {
          ok: true,
          source_code: this.code,
          source_name: this.name,
          http_status: res.status,
          attempts: attempt,
          items,
          raw_hash: rawHash,
        };
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
        if (attempt < maxAttempts) {
          // Exponential backoff: 500ms, 1500ms
          await new Promise((r) => setTimeout(r, 500 * Math.pow(3, attempt - 1)));
        }
      }
    }

    return {
      ok: false,
      source_code: this.code,
      source_name: this.name,
      http_status: lastStatus,
      attempts: maxAttempts,
      items: [],
      error: lastError,
    };
  }
}
