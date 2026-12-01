-- ==============================================================================
-- THE MORNING EDITION — MIGRATION 004: AUTHORIZE SECOND OWNER ACCOUNT
-- Migration: 004_authorize_second_owner.sql
-- Database: PostgreSQL / Supabase
-- Target: Authorize a second owner account alongside the primary owner
-- Note: Replace placeholders with your Supabase Auth UUID and email before running.
-- ==============================================================================

-- 1. Remove the single-row check constraint on app_security_config
ALTER TABLE public.app_security_config DROP CONSTRAINT IF EXISTS app_security_config_id_check;

-- 2. Add unique constraint on owner_user_id if not present
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'uq_app_security_config_owner_user_id'
    ) THEN
        ALTER TABLE public.app_security_config ADD CONSTRAINT uq_app_security_config_owner_user_id UNIQUE (owner_user_id);
    END IF;
END $$;

-- 3. Register an additional authorized owner UID (replace placeholders in Supabase SQL Editor)
-- INSERT INTO public.app_security_config (id, owner_user_id, owner_email)
-- VALUES (2, '<SECOND_OWNER_AUTH_USER_UUID>'::uuid, '<second-owner-email@example.com>')
-- ON CONFLICT (owner_user_id) DO UPDATE
-- SET owner_email = EXCLUDED.owner_email,
--     updated_at = now();

-- 4. Update the security function to check across all authorized owner UIDs
CREATE OR REPLACE FUNCTION public.is_authorized_owner()
RETURNS boolean AS $$
BEGIN
    -- Deny all unauthenticated visitors
    IF auth.uid() IS NULL THEN
        RETURN false;
    END IF;

    -- Authorize if the logged-in user matches any configured owner UID
    RETURN EXISTS (
        SELECT 1
        FROM public.app_security_config
        WHERE owner_user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- 5. Confirm both owners are configured
SELECT id, owner_user_id, owner_email, created_at, updated_at 
FROM public.app_security_config;
