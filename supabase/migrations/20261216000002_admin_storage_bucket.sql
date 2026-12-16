-- Bucket Supabase Storage untuk upload video & thumbnail testimoni
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'video-testimoni',
  'video-testimoni',
  true,
  52428800,
  ARRAY['video/mp4', 'video/webm', 'video/quicktime', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Allow public read video-testimoni bucket" ON storage.objects;
CREATE POLICY "Allow public read video-testimoni bucket"
ON storage.objects
FOR SELECT
USING (bucket_id = 'video-testimoni');
