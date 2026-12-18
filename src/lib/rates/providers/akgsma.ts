import { z } from "zod";
import type { FetchedMetalRateItem, MetalRateProvider, ProviderFetchResult } from "../types";

const akgsmaSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updated_at: z.string().optional(),
  currency: z.literal("INR"),
  gold_24k_per_gram: z.number().positive(),
  gold_22k_per_gram: z.number().positive(),
  gold_18k_per_gram: z.number().positive().optional(),
  silver_per_gram: z.number().positive().optional(),
});

/**
 * Adapter for an authorised AKGSMA (All Kerala Gold & Silver Merchants Association) feed.
 * Requires AKGSMA_API_URL and AKGSMA_API_KEY in server environment variables.
 */
export class AkgsmaProvider implements MetalRateProvider {
  code = "akgsma_feed";
  name = "AKGSMA Authorised Feed";
  supportsGold = true;
  supportsSilver = true;

  async fetchLatestRates(): Promise<ProviderFetchResult> {
    const url = process.env.AKGSMA_API_URL;
    const apiKey = process.env.AKGSMA_API_KEY;
    if (!url || !apiKey) {
      return {
        ok: false,
        source_code: this.code,
        source_name: this.name,
        attempts: 1,
        items: [],
        error: "AKGSMA authorised API credentials are not configured.",
      };
    }

    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${apiKey}`,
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
          error: `AKGSMA feed returned HTTP ${res.status}`,
        };
      }
      const parsed = akgsmaSchema.parse(await res.json());
      const items: FetchedMetalRateItem[] = [
        {
          metal_type: "gold",
          purity: "24K",
          price_per_gram: Number(parsed.gold_24k_per_gram.toFixed(2)),
          price_per_sovereign: Number((parsed.gold_24k_per_gram * 8).toFixed(2)),
          price_per_kg: null,
          currency: "INR",
          rate_date: parsed.date,
          source_updated_at: parsed.updated_at || new Date().toISOString(),
          source_code: this.code,
          source_name: this.name,
        },
        {
          metal_type: "gold",
          purity: "22K",
          price_per_gram: Number(parsed.gold_22k_per_gram.toFixed(2)),
          price_per_sovereign: Number((parsed.gold_22k_per_gram * 8).toFixed(2)),
          price_per_kg: null,
          currency: "INR",
          rate_date: parsed.date,
          source_updated_at: parsed.updated_at || new Date().toISOString(),
          source_code: this.code,
          source_name: this.name,
        },
      ];

      if (parsed.gold_18k_per_gram) {
        items.push({
          metal_type: "gold",
          purity: "18K",
          price_per_gram: Number(parsed.gold_18k_per_gram.toFixed(2)),
          price_per_sovereign: Number((parsed.gold_18k_per_gram * 8).toFixed(2)),
          price_per_kg: null,
          currency: "INR",
          rate_date: parsed.date,
          source_updated_at: parsed.updated_at || new Date().toISOString(),
          source_code: this.code,
          source_name: this.name,
        });
      }

      if (parsed.silver_per_gram) {
        items.push({
          metal_type: "silver",
          purity: "999",
          price_per_gram: Number(parsed.silver_per_gram.toFixed(2)),
          price_per_sovereign: null,
          price_per_kg: Number((parsed.silver_per_gram * 1000).toFixed(2)),
          currency: "INR",
          rate_date: parsed.date,
          source_updated_at: parsed.updated_at || new Date().toISOString(),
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
