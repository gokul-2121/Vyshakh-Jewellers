-- ============================================================================
-- VYSHAKH JEWELLERS - Supabase Cron Schedule (pg_cron + pg_net)
-- Runs every 15 minutes between 8:00 AM and 9:00 PM IST (02:30 - 15:30 UTC).
-- The Edge Function additionally enforces exact IST hours (08:00 - 21:00 IST).
--
-- Prerequisites in Supabase Dashboard:
--   1. Enable pg_cron and pg_net extensions.
--   2. Store project_url and cron_secret in Supabase Vault or replace placeholders below.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Remove existing schedule if re-running
SELECT cron.unschedule('vyshakh-sync-metal-rates')
WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'vyshakh-sync-metal-rates'
);

-- Schedule every 15 minutes across 02:00-15:59 UTC (covers 07:30-21:29 IST;
-- Edge Function trims strictly to 08:00-21:00 IST)
SELECT cron.schedule(
  'vyshakh-sync-metal-rates',
  '*/15 2-15 * * *',
  $$
  SELECT net.http_post(
    url := current_setting('app.settings.supabase_url', TRUE) || '/functions/v1/sync-metal-rates',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.settings.cron_secret', TRUE)
    ),
    body := jsonb_build_object('trigger', 'cron')
  );
  $$
);
