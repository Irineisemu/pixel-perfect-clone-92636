I will fix the buttons on the landing page that are currently not redirecting correctly and address critical security vulnerabilities identified in the database.

### 1. Landing Page Button Fix
The landing page is loaded via an iframe. I have already added a robust JavaScript listener in `public/landing.html` to intercept clicks on login and signup links and force a redirection of the top-level window. I will verify if any other buttons need similar treatment.

### 2. Security Fixes
I will implement a database migration to address several security issues:
- **Missing RLS Policies**: I will add RLS policies to the `ingestion_jobs`, `raw_payloads`, `datajud_cache`, and `rate_limit_buckets` tables. These tables currently have RLS enabled but no policies, which can lead to unintended access. I will restrict access to `service_role` only.
- **Sensitive Function Exposure**: I will revoke `EXECUTE` permissions from the `anon` and `authenticated` roles for several `SECURITY DEFINER` functions, most notably `get_tribunal_credential_for_scraper` and `set_tribunal_credential`, which handle encrypted passwords. These should only be accessible by the `service_role`.
- **General Function Hardening**: I will revoke public execution rights on other sensitive functions and explicitly grant them only to the roles that require them (e.g., `has_role` for authenticated users).

### Technical Details
- **Frontend**: Modified `public/landing.html` with a global click event listener using `window.top.location.href`.
- **Database**:
  - `REVOKE EXECUTE ON FUNCTION get_tribunal_credential_for_scraper FROM public, anon, authenticated;`
  - `REVOKE EXECUTE ON FUNCTION set_tribunal_credential FROM public, anon, authenticated;`
  - `GRANT EXECUTE ON FUNCTION get_tribunal_credential_for_scraper TO service_role;`
  - `GRANT EXECUTE ON FUNCTION set_tribunal_credential TO service_role;`
  - `CREATE POLICY "Service role only" ON ingestion_jobs FOR ALL TO service_role USING (true);` (and similar for others)
