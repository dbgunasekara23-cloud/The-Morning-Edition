-- ==============================================================================
-- THE MORNING EDITION — MIGRATION 005: THE DAILY CURIOSITY
-- ==============================================================================
-- Description: Additive migration adding 'daily_curiosity' column to daily_editions.
-- Integrity: Non-destructive, nullable JSONB column. Does not alter existing rows.
-- ==============================================================================

ALTER TABLE public.daily_editions
ADD COLUMN IF NOT EXISTS daily_curiosity JSONB DEFAULT NULL;

COMMENT ON COLUMN public.daily_editions.daily_curiosity IS 
'Verified daily curiosity fact: { headline, explanation, topic, sourceUrl, editionDate }';
