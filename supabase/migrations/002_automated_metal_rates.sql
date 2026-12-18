-- ============================================================================
-- VYSHAKH JEWELLERS - Automated Gold & Silver Rate Management Schema
-- Migration 002: Modular Providers, Approval Workflow, Overrides, History, Logs
-- ============================================================================

-- 1. METAL RATE SOURCES
CREATE TABLE IF NOT EXISTS public.metal_rate_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  provider_type TEXT NOT NULL CHECK (provider_type IN ('commercial_reference', 'akgsma', 'ibja', 'manual')),
  endpoint_url TEXT,
  supports_gold BOOLEAN NOT NULL DEFAULT TRUE,
  supports_silver BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  priority INT NOT NULL DEFAULT 10,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. METAL RATE SETTINGS (Singleton configuration)
CREATE TABLE IF NOT EXISTS public.metal_rate_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  operating_mode TEXT NOT NULL DEFAULT 'auto_fetch_approval'
    CHECK (operating_mode IN ('auto_publish', 'auto_fetch_approval', 'manual_only')),
  automation_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  external_api_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  active_gold_provider TEXT NOT NULL DEFAULT 'ponn_in' REFERENCES public.metal_rate_sources(code),
  active_silver_provider TEXT REFERENCES public.metal_rate_sources(code),
  abnormal_change_threshold_pct NUMERIC(5,2) NOT NULL DEFAULT 3.00 CHECK (abnormal_change_threshold_pct > 0),
  stale_after_hours INT NOT NULL DEFAULT 24 CHECK (stale_after_hours >= 1),
  consecutive_failure_alert_threshold INT NOT NULL DEFAULT 3 CHECK (consecutive_failure_alert_threshold >= 1),
  notify_on_daily_rate BOOLEAN NOT NULL DEFAULT FALSE,
  notify_on_intraday_change BOOLEAN NOT NULL DEFAULT TRUE,
  notify_on_pending_approval BOOLEAN NOT NULL DEFAULT TRUE,
  notify_on_api_failure BOOLEAN NOT NULL DEFAULT TRUE,
  notify_on_abnormal_movement BOOLEAN NOT NULL DEFAULT TRUE,
  notification_email TEXT,
  whatsapp_alert_number TEXT,
  last_sync_at TIMESTAMPTZ,
  last_success_at TIMESTAMPTZ,
  consecutive_failures INT NOT NULL DEFAULT 0,
  reference_disclaimer TEXT NOT NULL DEFAULT 'Rates are indicative and subject to market fluctuations. Final jewellery prices are confirmed at the showroom.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. METAL RATE HISTORY (Every fetched, approved, rejected, or manual rate record)
CREATE TABLE IF NOT EXISTS public.metal_rate_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metal_type TEXT NOT NULL CHECK (metal_type IN ('gold', 'silver')),
  purity TEXT NOT NULL CHECK (purity IN ('24K', '22K', '18K', '999', '925')),
  price_per_gram NUMERIC(12,2) NOT NULL CHECK (price_per_gram > 0),
  price_per_sovereign NUMERIC(12,2) GENERATED ALWAYS AS (
    CASE WHEN metal_type = 'gold' THEN price_per_gram * 8 ELSE NULL END
  ) STORED,
  price_per_kg NUMERIC(14,2) GENERATED ALWAYS AS (
    CASE WHEN metal_type = 'silver' THEN price_per_gram * 1000 ELSE NULL END
  ) STORED,
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  source_code TEXT NOT NULL REFERENCES public.metal_rate_sources(code),
  source_name TEXT NOT NULL,
  rate_date DATE NOT NULL,
  source_updated_at TIMESTAMPTZ,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approval_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (approval_status IN ('pending', 'pending_abnormal', 'approved', 'rejected', 'auto_published', 'manual_override')),
  is_abnormal_change BOOLEAN NOT NULL DEFAULT FALSE,
  pct_change_from_prev NUMERIC(7,3),
  publication_timestamp TIMESTAMPTZ,
  approved_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  is_manual_override BOOLEAN NOT NULL DEFAULT FALSE,
  override_reason TEXT,
  override_expires_at TIMESTAMPTZ,
  payload_hash TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_history_lookup
  ON public.metal_rate_history(metal_type, purity, rate_date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rate_history_approval
  ON public.metal_rate_history(approval_status, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_rate_history_dedupe
  ON public.metal_rate_history(metal_type, purity, rate_date, source_code, price_per_gram, COALESCE(source_updated_at, '1970-01-01T00:00:00Z'::timestamptz))
  WHERE is_manual_override = FALSE;

-- 4. PUBLISHED METAL RATES (Single canonical current rate per metal & purity)
CREATE TABLE IF NOT EXISTS public.published_metal_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metal_type TEXT NOT NULL CHECK (metal_type IN ('gold', 'silver')),
  purity TEXT NOT NULL CHECK (purity IN ('24K', '22K', '18K', '999', '925')),
  price_per_gram NUMERIC(12,2) NOT NULL CHECK (price_per_gram > 0),
  price_per_sovereign NUMERIC(12,2) GENERATED ALWAYS AS (
    CASE WHEN metal_type = 'gold' THEN price_per_gram * 8 ELSE NULL END
  ) STORED,
  price_per_kg NUMERIC(14,2) GENERATED ALWAYS AS (
    CASE WHEN metal_type = 'silver' THEN price_per_gram * 1000 ELSE NULL END
  ) STORED,
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  source_code TEXT NOT NULL REFERENCES public.metal_rate_sources(code),
  source_name TEXT NOT NULL,
  rate_date DATE NOT NULL,
  source_updated_at TIMESTAMPTZ,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approval_status TEXT NOT NULL
    CHECK (approval_status IN ('approved', 'auto_published', 'manual_override')),
  publication_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_manual_override BOOLEAN NOT NULL DEFAULT FALSE,
  override_reason TEXT,
  override_expires_at TIMESTAMPTZ,
  override_released_at TIMESTAMPTZ,
  history_id UUID REFERENCES public.metal_rate_history(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (metal_type, purity)
);

-- 5. METAL RATE SYNC LOGS (Execution & failure audit trail)
CREATE TABLE IF NOT EXISTS public.metal_rate_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_code TEXT NOT NULL,
  trigger_type TEXT NOT NULL CHECK (trigger_type IN ('cron', 'manual_sync', 'admin_action')),
  status TEXT NOT NULL CHECK (status IN ('success', 'no_change', 'pending_approval', 'abnormal_flagged', 'failed', 'disabled', 'skipped_override')),
  http_status INT,
  attempt_count INT NOT NULL DEFAULT 1,
  records_fetched INT NOT NULL DEFAULT 0,
  records_stored INT NOT NULL DEFAULT 0,
  error_message TEXT,
  duration_ms INT,
  notification_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sync_logs_created_at
  ON public.metal_rate_sync_logs(created_at DESC);

-- Triggers
CREATE TRIGGER trg_metal_rate_sources_updated
  BEFORE UPDATE ON public.metal_rate_sources
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_metal_rate_settings_updated
  BEFORE UPDATE ON public.metal_rate_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_metal_rate_history_updated
  BEFORE UPDATE ON public.metal_rate_history
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_published_metal_rates_updated
  BEFORE UPDATE ON public.published_metal_rates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.metal_rate_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metal_rate_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metal_rate_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.published_metal_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metal_rate_sync_logs ENABLE ROW LEVEL SECURITY;

-- Public read access ONLY for published rates, non-sensitive public source info, and approved/auto-published history for charts
CREATE POLICY "Public read published metal rates"
  ON public.published_metal_rates FOR SELECT
  USING (TRUE);

CREATE POLICY "Public read approved rate history"
  ON public.metal_rate_history FOR SELECT
  USING (approval_status IN ('approved', 'auto_published', 'manual_override'));

CREATE POLICY "Public read rate disclaimer settings"
  ON public.metal_rate_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Public read rate sources"
  ON public.metal_rate_sources FOR SELECT
  USING (TRUE);

-- Admin full access
CREATE POLICY "Admin manage metal_rate_sources"
  ON public.metal_rate_sources FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage metal_rate_settings"
  ON public.metal_rate_settings FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage metal_rate_history"
  ON public.metal_rate_history FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage published_metal_rates"
  ON public.published_metal_rates FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin read metal_rate_sync_logs"
  ON public.metal_rate_sync_logs FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================================
-- INITIAL SEED FOR PROVIDERS & SETTINGS
-- ============================================================================
INSERT INTO public.metal_rate_sources (code, name, provider_type, endpoint_url, supports_gold, supports_silver, is_enabled, priority, notes)
VALUES
  ('ponn_in', 'Ponn.in Kerala Gold Reference', 'commercial_reference', 'https://ponn.in/kerala_gold_rate_today.json', TRUE, FALSE, TRUE, 1, 'Initial free commercially permitted Kerala gold reference feed. Does not include silver.'),
  ('akgsma_feed', 'AKGSMA Authorised Feed', 'akgsma', NULL, TRUE, TRUE, FALSE, 2, 'Adapter ready for authorised All Kerala Gold and Silver Merchants Association feed.'),
  ('ibja_licensed', 'IBJA Licensed Bullion API', 'ibja', NULL, TRUE, TRUE, FALSE, 3, 'Adapter ready for licensed India Bullion and Jewellers Association API.'),
  ('manual_admin', 'Store Owner Manual Entry', 'manual', NULL, TRUE, TRUE, TRUE, 99, 'Direct rate publication or override by authorised Vyshakh Jewellers administrator.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.metal_rate_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
