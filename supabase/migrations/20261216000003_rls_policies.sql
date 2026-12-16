-- Policy RLS lengkap untuk table public.users, public.video_testimoni, dan bucket storage video-testimoni
-- Hak akses tulis/kelola diberikan kepada user Supabase Auth dengan app_metadata.role = 'admin'
-- (service_role pada Edge Function otomatis melewati RLS).

-- 1. Helper function cek role admin dari JWT Supabase Auth (app_metadata tidak bisa diubah oleh client)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- 2. RLS Table public.users
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin can read all users" ON public.users;
CREATE POLICY "Admin can read all users"
ON public.users
FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can insert users" ON public.users;
CREATE POLICY "Admin can insert users"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update users" ON public.users;
CREATE POLICY "Admin can update users"
ON public.users
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete users" ON public.users;
CREATE POLICY "Admin can delete users"
ON public.users
FOR DELETE
TO authenticated
USING (public.is_admin());

-- 3. RLS Table public.video_testimoni
ALTER TABLE public.video_testimoni ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read video_testimoni" ON public.video_testimoni;
CREATE POLICY "Allow public read video_testimoni"
ON public.video_testimoni
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admin can insert video_testimoni" ON public.video_testimoni;
CREATE POLICY "Admin can insert video_testimoni"
ON public.video_testimoni
FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update video_testimoni" ON public.video_testimoni;
CREATE POLICY "Admin can update video_testimoni"
ON public.video_testimoni
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete video_testimoni" ON public.video_testimoni;
CREATE POLICY "Admin can delete video_testimoni"
ON public.video_testimoni
FOR DELETE
TO authenticated
USING (public.is_admin());

-- 4. RLS Storage bucket video-testimoni (upload video & thumbnail oleh admin)
DROP POLICY IF EXISTS "Allow public read video-testimoni bucket" ON storage.objects;
CREATE POLICY "Allow public read video-testimoni bucket"
ON storage.objects
FOR SELECT
USING (bucket_id = 'video-testimoni');

DROP POLICY IF EXISTS "Admin can upload video-testimoni bucket" ON storage.objects;
CREATE POLICY "Admin can upload video-testimoni bucket"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'video-testimoni' AND public.is_admin());

DROP POLICY IF EXISTS "Admin can update video-testimoni bucket" ON storage.objects;
CREATE POLICY "Admin can update video-testimoni bucket"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'video-testimoni' AND public.is_admin())
WITH CHECK (bucket_id = 'video-testimoni' AND public.is_admin());

DROP POLICY IF EXISTS "Admin can delete video-testimoni bucket" ON storage.objects;
CREATE POLICY "Admin can delete video-testimoni bucket"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'video-testimoni' AND public.is_admin());

-- Catatan aktivasi akun admin di Supabase SQL Editor (ganti dengan email akun admin Anda):
-- UPDATE auth.users
-- SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- WHERE email = 'admin@example.com';
