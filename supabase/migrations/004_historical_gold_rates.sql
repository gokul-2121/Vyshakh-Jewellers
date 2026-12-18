-- ============================================================================
-- VYSHAKH JEWELLERS - Historical Gold Rate Backfill & Audit Schema
-- Migration 004: CC BY 4.0 KeralaGoldRates.in attribution, origin classification,
-- calculated vs recorded flags, and idempotent CSV import logs.
-- ============================================================================

-- 1. Register KeralaGoldRates.in CC BY 4.0 source
INSERT INTO public.metal_rate_sources (
  code,
  name,
  provider_type,
  endpoint_url,
  supports_gold,
  supports_silver,
  is_enabled,
  priority,
  notes
)
VALUES (
  'keralagoldrates_in',
  'KeralaGoldRates.in (CC BY 4.0)',
  'commercial_reference',
  'https://keralagoldrates.in/gold-rate-kerala.csv',
  TRUE,
  FALSE,
  TRUE,
  5,
  'Historical Kerala gold rate dataset licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). 22K prices are recorded market rates; 24K and 18K CSV values are calculated reference prices derived from 22K.'
)
ON CONFLICT (code) DO NOTHING;

-- 2. Extend metal_rate_history with clear origin & calculation metadata
ALTER TABLE public.metal_rate_history
  ADD COLUMN IF NOT EXISTS record_classification TEXT NOT NULL DEFAULT 'external_reference'
    CHECK (record_classification IN ('showroom_verified', 'external_reference', 'historical_backfill')),
  ADD COLUMN IF NOT EXISTS is_calculated BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS imported_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS license_name TEXT;

CREATE INDEX IF NOT EXISTS idx_rate_history_classification_date
  ON public.metal_rate_history(record_classification, metal_type, purity, rate_date DESC);

-- Prevent duplicate external/historical records for the same date, purity, and source
CREATE UNIQUE INDEX IF NOT EXISTS idx_rate_history_source_date_unique
  ON public.metal_rate_history(metal_type, purity, rate_date, source_code)
  WHERE source_code = 'keralagoldrates_in';

-- 3. Historical CSV Import Logs table
CREATE TABLE IF NOT EXISTS public.metal_rate_import_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_code TEXT NOT NULL REFERENCES public.metal_rate_sources(code),
  source_url TEXT,
  license_name TEXT NOT NULL DEFAULT 'CC BY 4.0',
  total_csv_rows INT NOT NULL DEFAULT 0,
  records_imported INT NOT NULL DEFAULT 0,
  duplicates_skipped INT NOT NULL DEFAULT 0,
  showroom_preserved INT NOT NULL DEFAULT 0,
  invalid_rows INT NOT NULL DEFAULT 0,
  earliest_date DATE,
  latest_date DATE,
  status TEXT NOT NULL CHECK (status IN ('preview', 'completed', 'failed')),
  notes TEXT,
  imported_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.metal_rate_import_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin manage metal_rate_import_logs"
  ON public.metal_rate_import_logs FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());
