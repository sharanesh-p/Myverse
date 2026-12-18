-- ============================================================================
-- MYVERSE — Phase 3/4: Safe Sample Data Cleanup
-- Deletes ONLY rows marked `is_sample_data = true` (and placeholder owner row
-- if `is_placeholder = true`), leaving any real owner entries untouched.
-- ============================================================================

DELETE FROM public.diary_entries
WHERE is_sample_data = true;

DELETE FROM public.media_items
WHERE is_sample_data = true;

DELETE FROM public.owner_profile
WHERE is_placeholder = true;
