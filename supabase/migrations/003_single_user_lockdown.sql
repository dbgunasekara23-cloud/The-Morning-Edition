-- ==============================================================================
-- THE MORNING EDITION — MIGRATION 003: SINGLE-USER AUTHORIZED LOCKDOWN
-- Migration: 003_single_user_lockdown.sql
-- Database: PostgreSQL / Supabase
-- Target: Strict single-user privacy enforcement & service-role grant repair
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. REPAIR POSTGRESQL ROLE PRIVILEGES
-- Ensures the backend service-role key has full access for ingestion, publishing
-- and cron jobs, and authenticated role has necessary read permissions.
-- ------------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON TABLE public.daily_editions TO authenticated;
GRANT SELECT ON TABLE public.edition_articles TO authenticated;
GRANT SELECT ON TABLE public.retrieved_articles TO authenticated;
GRANT SELECT ON TABLE public.news_sources TO authenticated;
GRANT SELECT ON TABLE public.generation_logs TO authenticated;
GRANT ALL ON TABLE public.saved_articles TO authenticated;

-- ------------------------------------------------------------------------------
-- 2. DROP OVERLY PERMISSIVE "TO authenticated USING (true)" POLICIES
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authorized user can view editions" ON public.daily_editions;
DROP POLICY IF EXISTS "Authorized user can view edition articles" ON public.edition_articles;
DROP POLICY IF EXISTS "Authorized user can view retrieved articles" ON public.retrieved_articles;
DROP POLICY IF EXISTS "Authorized user can view sources" ON public.news_sources;
DROP POLICY IF EXISTS "Authorized user can view generation audit logs" ON public.generation_logs;
DROP POLICY IF EXISTS "Authorized user owns saved articles" ON public.saved_articles;
DROP POLICY IF EXISTS "Single owner can view daily editions" ON public.daily_editions;
DROP POLICY IF EXISTS "Single owner can view edition articles" ON public.edition_articles;
DROP POLICY IF EXISTS "Single owner can view retrieved articles" ON public.retrieved_articles;
DROP POLICY IF EXISTS "Single owner can view news sources" ON public.news_sources;
DROP POLICY IF EXISTS "Single owner can view audit logs" ON public.generation_logs;
DROP POLICY IF EXISTS "Single owner can manage personal bookmarks" ON public.saved_articles;

-- ------------------------------------------------------------------------------
-- 3. SINGLE-USER SECURITY CONFIGURATION TABLE & AUTH VERIFIER
-- Holds the designated owner's Supabase Auth user ID (and/or email).
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_security_config (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    owner_user_id UUID, -- Your Supabase Auth User UID
    owner_email TEXT,   -- Optional: Your login email as an additional check
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.app_security_config ENABLE ROW LEVEL SECURITY;
GRANT ALL ON TABLE public.app_security_config TO service_role;
GRANT SELECT ON TABLE public.app_security_config TO authenticated;

-- Security check function: returns true ONLY if caller's auth.uid() matches owner_user_id
CREATE OR REPLACE FUNCTION public.is_authorized_owner()
RETURNS boolean AS $$
DECLARE
    v_owner_id UUID;
    v_owner_email TEXT;
BEGIN
    -- Unauthenticated requests are immediately denied
    IF auth.uid() IS NULL THEN
        RETURN false;
    END IF;

    SELECT owner_user_id, owner_email INTO v_owner_id, v_owner_email
    FROM public.app_security_config
    WHERE id = 1;

    -- Strict match against configured owner UUID
    IF v_owner_id IS NOT NULL THEN
        RETURN auth.uid() = v_owner_id;
    END IF;

    -- Secondary match against configured owner email in JWT
    IF v_owner_email IS NOT NULL THEN
        RETURN (auth.jwt() ->> 'email') = v_owner_email;
    END IF;

    -- Deny-by-default if owner has not been configured yet
    RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ------------------------------------------------------------------------------
-- 4. STRICT SINGLE-USER ROW LEVEL SECURITY POLICIES
-- Only the designated owner ID can read editions, articles, sources, and logs.
-- Any other authenticated user receives 0 rows.
-- ------------------------------------------------------------------------------
CREATE POLICY "Single owner can view daily editions"
    ON public.daily_editions
    FOR SELECT
    TO authenticated
    USING (public.is_authorized_owner());

CREATE POLICY "Single owner can view edition articles"
    ON public.edition_articles
    FOR SELECT
    TO authenticated
    USING (public.is_authorized_owner());

CREATE POLICY "Single owner can view retrieved articles"
    ON public.retrieved_articles
    FOR SELECT
    TO authenticated
    USING (public.is_authorized_owner());

CREATE POLICY "Single owner can view news sources"
    ON public.news_sources
    FOR SELECT
    TO authenticated
    USING (public.is_authorized_owner());

CREATE POLICY "Single owner can view audit logs"
    ON public.generation_logs
    FOR SELECT
    TO authenticated
    USING (public.is_authorized_owner());

-- ------------------------------------------------------------------------------
-- 5. SAVED ARTICLES (BOOKMARKS) SINGLE-USER RESTRICTION
-- User must be the verified single owner AND the saved bookmark must match their auth.uid()
-- ------------------------------------------------------------------------------
CREATE POLICY "Single owner can manage personal bookmarks"
    ON public.saved_articles
    FOR ALL
    TO authenticated
    USING (
        public.is_authorized_owner() 
        AND auth.uid() = user_id
    )
    WITH CHECK (
        public.is_authorized_owner() 
        AND auth.uid() = user_id
    );

-- ------------------------------------------------------------------------------
-- 6. SET YOUR OWNER USER ID (INSTRUCTIONS)
-- Run the following line with your actual Supabase Auth User UID:
--
-- INSERT INTO public.app_security_config (id, owner_user_id)
-- VALUES (1, 'YOUR_AUTH_USER_UUID_HERE'::uuid)
-- ON CONFLICT (id) DO UPDATE SET owner_user_id = EXCLUDED.owner_user_id;
-- ------------------------------------------------------------------------------
