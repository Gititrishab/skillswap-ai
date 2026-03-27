-- ============================================
-- Schema V5: Image Upload / Storage
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Create storage bucket (run in SQL Editor)
INSERT INTO storage.buckets (id, name, public)
VALUES ('user-assets', 'user-assets', true)
ON CONFLICT (id) DO NOTHING;

-- 2. RLS policies for storage
-- Allow authenticated users to upload to their own folder
CREATE POLICY "Users can upload their own assets"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'user-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to update their own assets
CREATE POLICY "Users can update their own assets"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'user-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to delete their own assets
CREATE POLICY "Users can delete their own assets"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'user-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access
CREATE POLICY "Public read access for user assets"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'user-assets');
