-- ==============================================================================
-- THE MORNING EDITION — COMPLETE CONSOLIDATED SCHEMA (WITH PRIVACY HARDENING)
-- Database: PostgreSQL / Supabase
-- Target Timezone: Asia/Colombo (UTC+05:30)
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. NEWS SOURCES (Configurable trusted RSS feeds, APIs & discovery channels)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.news_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    feed_url TEXT NOT NULL,
    feed_type TEXT NOT NULL CHECK (feed_type IN ('rss', 'atom', 'hackernews', 'google_news_rss')),
    category TEXT NOT NULL CHECK (category IN ('ai-ml', 'tech-software', 'world-news', 'good-news', 'general')),
    publisher_name TEXT NOT NULL,
    publisher_domain TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    freshness_hours INTEGER DEFAULT 48 NOT NULL,
    rate_limit_seconds INTEGER DEFAULT 5 NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_news_sources_active ON public.news_sources(is_active);
CREATE INDEX IF NOT EXISTS idx_news_sources_category ON public.news_sources(category);

-- ------------------------------------------------------------------------------
-- 2. RETRIEVED ARTICLES (Real, validated, deduplicated source articles)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.retrieved_articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID REFERENCES public.news_sources(id) ON DELETE SET NULL,
    headline TEXT NOT NULL,
    normalized_title TEXT NOT NULL,
    url TEXT UNIQUE NOT NULL,
    url_hash TEXT UNIQUE NOT NULL,
    raw_summary TEXT,
    raw_content TEXT,
    publisher TEXT NOT NULL,
    publisher_domain TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('ai-ml', 'tech-software', 'world-news', 'good-news')),
    original_published_at TIMESTAMPTZ NOT NULL, -- Never fabricated
    retrieved_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    reading_time_minutes INTEGER DEFAULT 3 NOT NULL,
    author TEXT,
    image_url TEXT,
    image_credit TEXT,
    status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'selected', 'rejected', 'archived')),
    rejection_reason TEXT,
    metadata JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_articles_url_hash ON public.retrieved_articles(url_hash);
CREATE INDEX IF NOT EXISTS idx_articles_normalized_title ON public.retrieved_articles(normalized_title);
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON public.retrieved_articles(original_published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_category ON public.retrieved_articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_status ON public.retrieved_articles(status);

-- ------------------------------------------------------------------------------
-- 3. DAILY EDITIONS (Published and draft broadsheet editions)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.daily_editions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    edition_date DATE UNIQUE NOT NULL,
    edition_time TEXT NOT NULL DEFAULT '07:00 Asia/Colombo',
    volume_number TEXT NOT NULL DEFAULT 'VOL. I',
    issue_number INTEGER NOT NULL,
    editorial_notice TEXT DEFAULT 'Single-User Daily Broad-Sheet · Asia/Colombo (UTC+05:30)',
    motto TEXT NOT NULL DEFAULT 'Veritas in Luce · Dedicated to Rigorous Truth, Human Progress, and Intellectual Breadth',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived', 'failed')),
    published_at TIMESTAMPTZ,
    generation_duration_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_daily_editions_date ON public.daily_editions(edition_date DESC);
CREATE INDEX IF NOT EXISTS idx_daily_editions_status ON public.daily_editions(status);

-- ------------------------------------------------------------------------------
-- 4. EDITION ARTICLE ASSOCIATIONS (Sections, rankings, editorial summaries)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.edition_articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    edition_id UUID NOT NULL REFERENCES public.daily_editions(id) ON DELETE CASCADE,
    article_id UUID NOT NULL REFERENCES public.retrieved_articles(id) ON DELETE RESTRICT,
    position INTEGER NOT NULL,
    section TEXT NOT NULL CHECK (section IN ('lead', 'ai-ml', 'tech-software', 'world-news', 'good-news', 'learning')),
    editorial_headline TEXT,
    editorial_summary TEXT,
    why_it_matters TEXT,
    kicker TEXT,
    takeaways JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    CONSTRAINT uq_edition_article UNIQUE (edition_id, article_id),
    CONSTRAINT uq_edition_section_position UNIQUE (edition_id, section, position)
);

CREATE INDEX IF NOT EXISTS idx_edition_articles_edition_id ON public.edition_articles(edition_id);
CREATE INDEX IF NOT EXISTS idx_edition_articles_section ON public.edition_articles(section);

-- ------------------------------------------------------------------------------
-- 5. SAVED ARTICLES (Single-user personal bookmarks)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.saved_articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID,
    article_id UUID NOT NULL REFERENCES public.retrieved_articles(id) ON DELETE CASCADE,
    notes TEXT,
    saved_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    CONSTRAINT uq_user_saved_article UNIQUE (user_id, article_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_articles_user_id ON public.saved_articles(user_id);

-- ------------------------------------------------------------------------------
-- 6. GENERATION & PUBLICATION AUDIT LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.generation_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    edition_date DATE NOT NULL,
    phase TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('info', 'warning', 'error', 'success')),
    message TEXT NOT NULL,
    details JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_generation_logs_date ON public.generation_logs(edition_date DESC);
CREATE INDEX IF NOT EXISTS idx_generation_logs_phase ON public.generation_logs(phase);

-- ------------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) POLICIES — STRICT SINGLE-USER PRIVACY
-- ------------------------------------------------------------------------------
ALTER TABLE public.news_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retrieved_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.edition_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generation_logs ENABLE ROW LEVEL SECURITY;

-- Drop any previous permissive policies if re-running
DROP POLICY IF EXISTS "Public can view published editions" ON public.daily_editions;
DROP POLICY IF EXISTS "Public can view articles in published editions" ON public.edition_articles;
DROP POLICY IF EXISTS "Public can view published retrieved articles" ON public.retrieved_articles;
DROP POLICY IF EXISTS "Users can manage their saved articles" ON public.saved_articles;
DROP POLICY IF EXISTS "Authorized user can view editions" ON public.daily_editions;
DROP POLICY IF EXISTS "Authorized user can view edition articles" ON public.edition_articles;
DROP POLICY IF EXISTS "Authorized user can view retrieved articles" ON public.retrieved_articles;
DROP POLICY IF EXISTS "Authorized user can view sources" ON public.news_sources;
DROP POLICY IF EXISTS "Authorized user can view generation audit logs" ON public.generation_logs;
DROP POLICY IF EXISTS "Authorized user owns saved articles" ON public.saved_articles;

-- Strict single-user authenticated access policies:
CREATE POLICY "Authorized user can view editions"
    ON public.daily_editions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authorized user can view edition articles"
    ON public.edition_articles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authorized user can view retrieved articles"
    ON public.retrieved_articles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authorized user can view sources"
    ON public.news_sources FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authorized user can view generation audit logs"
    ON public.generation_logs FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authorized user owns saved articles"
    ON public.saved_articles FOR ALL TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Note: Server-side API jobs using SUPABASE_SERVICE_ROLE_KEY automatically
-- bypass Row Level Security in PostgreSQL, ensuring private backend execution.
