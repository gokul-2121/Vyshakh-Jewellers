import type { FetchedMetalRateItem, PublishedMetalRateRecord } from "./types";

export function getIstNow(now = new Date()): Date {
  // Convert to IST (+05:30) wall clock representation via UTC offset math
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utcMs + 5.5 * 60 * 60 * 1000);
}

export function getIstDateString(now = new Date()): string {
  const ist = getIstNow(now);
  const y = ist.getFullYear();
  const m = String(ist.getMonth() + 1).padStart(2, "0");
  const d = String(ist.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isWithinIstSyncWindow(now = new Date()): boolean {
  const ist = getIstNow(now);
  const hour = ist.getHours();
  // Between 8:00 AM (08:00) and 9:00 PM (21:00) IST inclusive of 21:00 exact
  if (hour >= 8 && hour < 21) return true;
  if (hour === 21 && ist.getMinutes() === 0) return true;
  return false;
}

export function isManualOverrideActive(
  published: Pick<
    PublishedMetalRateRecord,
    "is_manual_override" | "override_expires_at"
  > | null | undefined,
  now = new Date()
): boolean {
  if (!published || !published.is_manual_override) return false;
  if (!published.override_expires_at) return true;
  return new Date(published.override_expires_at).getTime() > now.getTime();
}

export interface RateValidationOutcome {
  valid: boolean;
  reason?: string;
  isChanged: boolean;
  isAbnormal: boolean;
  pctChange: number | null;
}

export function validateIncomingRate(
  item: FetchedMetalRateItem,
  existingPublished: PublishedMetalRateRecord | null,
  abnormalThresholdPct = 3.0,
  now = new Date()
): RateValidationOutcome {
  if (!Number.isFinite(item.price_per_gram) || item.price_per_gram <= 0) {
    return {
      valid: false,
      reason: "Price per gram must be greater than zero.",
      isChanged: false,
      isAbnormal: false,
      pctChange: null,
    };
  }

  if (item.currency !== "INR") {
    return {
      valid: false,
      reason: `Unsupported currency: ${item.currency}`,
      isChanged: false,
      isAbnormal: false,
      pctChange: null,
    };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.rate_date)) {
    return {
      valid: false,
      reason: "Invalid rate_date format.",
      isChanged: false,
      isAbnormal: false,
      pctChange: null,
    };
  }

  // Never allow future dates beyond +1 day IST
  const todayIst = getIstDateString(now);
  const tomorrowIst = getIstDateString(new Date(now.getTime() + 24 * 60 * 60 * 1000));
  if (item.rate_date > tomorrowIst) {
    return {
      valid: false,
      reason: `Incoming rate date ${item.rate_date} is in the future (today IST: ${todayIst}).`,
      isChanged: false,
      isAbnormal: false,
      pctChange: null,
    };
  }

  // Never publish older rates as today's rates
  if (existingPublished && item.rate_date < existingPublished.rate_date) {
    return {
      valid: false,
      reason: `Incoming rate date (${item.rate_date}) is older than currently published rate (${existingPublished.rate_date}).`,
      isChanged: false,
      isAbnormal: false,
      pctChange: null,
    };
  }

  let pctChange: number | null = null;
  let isChanged = true;
  let isAbnormal = false;

  if (existingPublished && existingPublished.price_per_gram > 0) {
    const prev = Number(existingPublished.price_per_gram);
    pctChange = Number((((item.price_per_gram - prev) / prev) * 100).toFixed(3));
    isChanged =
      Math.abs(item.price_per_gram - prev) >= 0.01 ||
      item.rate_date > existingPublished.rate_date;

    if (Math.abs(pctChange) >= abnormalThresholdPct) {
      isAbnormal = true;
    }
  }

  return {
    valid: true,
    isChanged,
    isAbnormal,
    pctChange,
  };
}

export function formatIstTimestamp(isoString: string | null | undefined): string {
  if (!isoString) return "Pending";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "Pending";
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(d) + " IST"
  );
}

export function evaluateStaleRate(
  rateDate: string | null,
  publishedAt: string | null,
  staleAfterHours = 24,
  now = new Date()
): { isStale: boolean; staleReason: string | null } {
  if (!rateDate || !publishedAt) {
    return {
      isStale: true,
      staleReason: "No verified store rate has been published yet.",
    };
  }

  const todayIst = getIstDateString(now);
  if (rateDate < todayIst) {
    return {
      isStale: true,
      staleReason: `Showing last verified rate from ${rateDate}. Today's rate has not been published yet.`,
    };
  }

  const ageHours = (now.getTime() - new Date(publishedAt).getTime()) / (1000 * 60 * 60);
  if (ageHours > staleAfterHours) {
    return {
      isStale: true,
      staleReason: `Last verified rate update was over ${staleAfterHours} hours ago.`,
    };
  }

  return { isStale: false, staleReason: null };
}
