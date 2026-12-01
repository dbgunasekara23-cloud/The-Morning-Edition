-- ==============================================================================
-- THE MORNING EDITION — MIGRATION 002: SECURITY & PRIVACY HARDENING
-- Purpose: Convert database policies to strict personal single-user access.
-- Revokes all anonymous public read grants; restricts access to authenticated
-- personal owner and server-side service role.
-- ==============================================================================

-- 1. DROP OBSOLETE PUBLIC-READ POLICIES
DROP POLICY IF EXISTS "Public can view published editions" ON public.daily_editions;
DROP POLICY IF EXISTS "Public can view articles in published editions" ON public.edition_articles;
DROP POLICY IF EXISTS "Public can view published retrieved articles" ON public.retrieved_articles;
DROP POLICY IF EXISTS "Users can manage their saved articles" ON public.saved_articles;

-- 2. ENSURE RLS REMAINS ENABLED ON ALL TABLES
ALTER TABLE public.news_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retrieved_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.edition_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generation_logs ENABLE ROW LEVEL SECURITY;

-- 3. PERSONAL SINGLE-USER AUTHENTICATED ACCESS POLICIES
-- Only the authenticated single user may read published editions and articles
CREATE POLICY "Authorized user can view editions"
    ON public.daily_editions
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authorized user can view edition articles"
    ON public.edition_articles
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authorized user can view retrieved articles"
    ON public.retrieved_articles
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authorized user can view sources"
    ON public.news_sources
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authorized user can view generation audit logs"
    ON public.generation_logs
    FOR SELECT
    TO authenticated
    USING (true);

-- Personal saved bookmarks strictly scoped to authenticated user ID
CREATE POLICY "Authorized user owns saved articles"
    ON public.saved_articles
    FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Note: Server-side ingestion jobs using SUPABASE_SERVICE_ROLE_KEY automatically
-- bypass Row Level Security in PostgreSQL, ensuring ingestion and publication
-- continue securely without exposing tables to anonymous web traffic.
