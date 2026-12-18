-- ============================================================================
-- MYVERSE — Phase 3: Supabase Storage Buckets & Public Read Policies
-- Execution order: Run 02_storage.sql SECOND (after 01_schema.sql).
-- ============================================================================

-- 1. Create public-read buckets for covers/artworks and owner assets
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('media-covers', 'media-covers', true),
  ('owner-assets', 'owner-assets', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Public read-only SELECT policies scoped strictly to these buckets.
--    No anonymous upload, update, or delete policies are granted.
DROP POLICY IF EXISTS "Public read media-covers and owner-assets" ON storage.objects;
CREATE POLICY "Public read media-covers and owner-assets"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('media-covers', 'owner-assets'));
