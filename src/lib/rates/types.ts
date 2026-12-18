export type MetalKind = "gold" | "silver";
export type GoldPurity = "24K" | "22K" | "18K";
export type SilverPurity = "999" | "925";
export type MetalPurity = GoldPurity | SilverPurity;

export type OperatingMode =
  | "auto_publish"
  | "auto_fetch_approval"
  | "manual_only";

export type ApprovalStatus =
  | "pending"
  | "pending_abnormal"
  | "approved"
  | "rejected"
  | "auto_published"
  | "manual_override";

export interface FetchedMetalRateItem {
  metal_type: MetalKind;
  purity: MetalPurity;
  price_per_gram: number;
  price_per_sovereign: number | null;
  price_per_kg: number | null;
  currency: "INR";
  rate_date: string; // YYYY-MM-DD
  source_updated_at: string | null;
  source_code: string;
  source_name: string;
}

export interface ProviderFetchResult {
  ok: boolean;
  source_code: string;
  source_name: string;
  http_status?: number;
  attempts: number;
  items: FetchedMetalRateItem[];
  raw_hash?: string;
  error?: string;
}

export interface MetalRateProvider {
  code: string;
  name: string;
  supportsGold: boolean;
  supportsSilver: boolean;
  fetchLatestRates(): Promise<ProviderFetchResult>;
}

export interface MetalRateSettings {
  operating_mode: OperatingMode;
  automation_enabled: boolean;
  external_api_enabled: boolean;
  active_gold_provider: string;
  active_silver_provider: string | null;
  abnormal_change_threshold_pct: number;
  stale_after_hours: number;
  consecutive_failure_alert_threshold: number;
  notify_on_daily_rate: boolean;
  notify_on_intraday_change: boolean;
  notify_on_pending_approval: boolean;
  notify_on_api_failure: boolean;
  notify_on_abnormal_movement: boolean;
  notification_email: string | null;
  whatsapp_alert_number: string | null;
  last_sync_at: string | null;
  last_success_at: string | null;
  consecutive_failures: number;
  reference_disclaimer: string;
}

export interface PublishedMetalRateRecord {
  id: string;
  metal_type: MetalKind;
  purity: MetalPurity;
  price_per_gram: number;
  price_per_sovereign: number | null;
  price_per_kg: number | null;
  currency: "INR";
  source_code: string;
  source_name: string;
  rate_date: string;
  source_updated_at: string | null;
  fetched_at: string;
  approval_status: "approved" | "auto_published" | "manual_override";
  publication_timestamp: string;
  is_manual_override: boolean;
  override_reason: string | null;
  override_expires_at: string | null;
}

export type RecordClassification =
  | "showroom_verified"
  | "external_reference"
  | "historical_backfill";

export interface MetalRateHistoryRecord {
  id: string;
  metal_type: MetalKind;
  purity: MetalPurity;
  price_per_gram: number;
  price_per_sovereign: number | null;
  price_per_kg: number | null;
  currency: "INR";
  source_code: string;
  source_name: string;
  rate_date: string;
  source_updated_at: string | null;
  fetched_at: string;
  approval_status: ApprovalStatus;
  is_abnormal_change: boolean;
  pct_change_from_prev: number | null;
  publication_timestamp: string | null;
  is_manual_override: boolean;
  override_reason: string | null;
  override_expires_at: string | null;
  record_classification?: RecordClassification;
  is_calculated?: boolean;
  imported_at?: string | null;
  license_name?: string | null;
  notes: string | null;
  created_at: string;
}

export interface HistoricalImportLogRecord {
  id: string;
  source_code: string;
  source_url: string | null;
  license_name: string;
  total_csv_rows: number;
  records_imported: number;
  duplicates_skipped: number;
  showroom_preserved: number;
  invalid_rows: number;
  earliest_date: string | null;
  latest_date: string | null;
  status: "preview" | "completed" | "failed";
  notes: string | null;
  created_at: string;
}

export interface HistoricalCsvPreview {
  sourceUrl: string;
  licenseName: string;
  totalCsvRows: number;
  validRows: number;
  invalidRows: number;
  totalExpandedRecords: number;
  newRecordsToImport: number;
  duplicatesSkipped: number;
  showroomPreserved: number;
  earliestDate: string | null;
  latestDate: string | null;
  sampleRows: Array<{
    date: string;
    k22_per_gram: number;
    k22_per_pavan: number;
    k24_per_gram: number;
    k18_per_gram: number;
  }>;
}

export interface MetalRateSyncLogRecord {
  id: string;
  provider_code: string;
  trigger_type: "cron" | "manual_sync" | "admin_action";
  status: string;
  http_status: number | null;
  attempt_count: number;
  records_fetched: number;
  records_stored: number;
  error_message: string | null;
  duration_ms: number | null;
  notification_sent: boolean;
  created_at: string;
}

export interface CentralPublishedRateBundle {
  gold24k: PublishedMetalRateRecord | null;
  gold22k: PublishedMetalRateRecord | null;
  gold18k: PublishedMetalRateRecord | null;
  silver999: PublishedMetalRateRecord | null;
  isStale: boolean;
  staleReason: string | null;
  latestDate: string | null;
  latestPublishedAt: string | null;
  sourceSummary: string;
  disclaimer: string;
  hasAnyOverride: boolean;
}
