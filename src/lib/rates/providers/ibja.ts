import { z } from "zod";
import type { FetchedMetalRateItem, MetalRateProvider, ProviderFetchResult } from "../types";

const ibjaSchema = z.object({
  rate_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  published_at: z.string().optional(),
  currency: z.literal("INR"),
  rates: z.object({
    gold_999: z.number().positive(),
    gold_916: z.number().positive(),
    gold_750: z.number().positive().optional(),
    silver_999_per_kg: z.number().positive().optional(),
  }),
});

/**
 * Adapter for a licensed IBJA (India Bullion and Jewellers Association) API.
 * Requires IBJA_API_URL and IBJA_API_KEY in server environment variables.
 */
export class IbjaProvider implements MetalRateProvider {
  code = "ibja_licensed";
  name = "IBJA Licensed Bullion API";
  supportsGold = true;
  supportsSilver = true;

  async fetchLatestRates(): Promise<ProviderFetchResult> {
    const url = process.env.IBJA_API_URL;
    const apiKey = process.env.IBJA_API_KEY;
    if (!url || !apiKey) {
      return {
        ok: false,
        source_code: this.code,
        source_name: this.name,
        attempts: 1,
        items: [],
        error: "IBJA licensed API credentials are not configured.",
      };
    }

    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          "X-API-Key": apiKey,
        },
        cache: "no-store",
      });
      if (!res.ok) {
        return {
          ok: false,
          source_code: this.code,
          source_name: this.name,
          http_status: res.status,
          attempts: 1,
          items: [],
          error: `IBJA API returned HTTP ${res.status}`,
        };
      }
      const parsed = ibjaSchema.parse(await res.json());
      const items: FetchedMetalRateItem[] = [
        {
          metal_type: "gold",
          purity: "24K",
          price_per_gram: Number(parsed.rates.gold_999.toFixed(2)),
          price_per_sovereign: Number((parsed.rates.gold_999 * 8).toFixed(2)),
          price_per_kg: null,
          currency: "INR",
          rate_date: parsed.rate_date,
          source_updated_at: parsed.published_at || new Date().toISOString(),
          source_code: this.code,
          source_name: this.name,
        },
        {
          metal_type: "gold",
          purity: "22K",
          price_per_gram: Number(parsed.rates.gold_916.toFixed(2)),
          price_per_sovereign: Number((parsed.rates.gold_916 * 8).toFixed(2)),
          price_per_kg: null,
          currency: "INR",
          rate_date: parsed.rate_date,
          source_updated_at: parsed.published_at || new Date().toISOString(),
          source_code: this.code,
          source_name: this.name,
        },
      ];

      if (parsed.rates.gold_750) {
        items.push({
          metal_type: "gold",
          purity: "18K",
          price_per_gram: Number(parsed.rates.gold_750.toFixed(2)),
          price_per_sovereign: Number((parsed.rates.gold_750 * 8).toFixed(2)),
          price_per_kg: null,
          currency: "INR",
          rate_date: parsed.rate_date,
          source_updated_at: parsed.published_at || new Date().toISOString(),
          source_code: this.code,
          source_name: this.name,
        });
      }

      if (parsed.rates.silver_999_per_kg) {
        const silverPerGram = parsed.rates.silver_999_per_kg / 1000;
        items.push({
          metal_type: "silver",
          purity: "999",
          price_per_gram: Number(silverPerGram.toFixed(2)),
          price_per_sovereign: null,
          price_per_kg: Number(parsed.rates.silver_999_per_kg.toFixed(2)),
          currency: "INR",
          rate_date: parsed.rate_date,
          source_updated_at: parsed.published_at || new Date().toISOString(),
          source_code: this.code,
          source_name: this.name,
        });
      }

      return {
        ok: true,
        source_code: this.code,
        source_name: this.name,
        http_status: res.status,
        attempts: 1,
        items,
      };
    } catch (err) {
      return {
        ok: false,
        source_code: this.code,
        source_name: this.name,
        attempts: 1,
        items: [],
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
}
