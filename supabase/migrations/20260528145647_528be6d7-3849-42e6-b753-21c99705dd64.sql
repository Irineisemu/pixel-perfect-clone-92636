-- 1. Fix RLS for tables with no policies
DO $$
BEGIN
    -- ingestion_jobs
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'ingestion_jobs') THEN
        EXECUTE 'CREATE POLICY "Service role only" ON public.ingestion_jobs FOR ALL TO service_role USING (true) WITH CHECK (true)';
    END IF;

    -- raw_payloads
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'raw_payloads') THEN
        EXECUTE 'CREATE POLICY "Service role only" ON public.raw_payloads FOR ALL TO service_role USING (true) WITH CHECK (true)';
    END IF;

    -- datajud_cache
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'datajud_cache') THEN
        EXECUTE 'CREATE POLICY "Service role only" ON public.datajud_cache FOR ALL TO service_role USING (true) WITH CHECK (true)';
    END IF;

    -- rate_limit_buckets
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'rate_limit_buckets') THEN
        EXECUTE 'CREATE POLICY "Service role only" ON public.rate_limit_buckets FOR ALL TO service_role USING (true) WITH CHECK (true)';
    END IF;
END $$;

-- 2. Revoke public execute on SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.get_tribunal_credential_for_scraper(uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_tribunal_credential(text, text, text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.pick_ingestion_jobs(ingestion_job_status[], text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_credential_validation(uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enforce_radar_limit() FROM PUBLIC, anon, authenticated;

-- 3. Grant execute to appropriate roles
GRANT EXECUTE ON FUNCTION public.get_tribunal_credential_for_scraper(uuid, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.set_tribunal_credential(text, text, text, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.pick_ingestion_jobs(ingestion_job_status[], text, integer, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.update_credential_validation(uuid, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.enforce_radar_limit() TO service_role;

-- handle_new_user is a trigger, usually only executed by the DB, but let's be safe
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role, postgres;

-- has_role and consume_rate_limit are needed by authenticated users for RLS/App logic
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.consume_rate_limit(text, numeric, numeric, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, numeric, numeric, numeric) TO authenticated, service_role;
