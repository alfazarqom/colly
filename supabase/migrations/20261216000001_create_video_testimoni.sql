-- Tabel video_testimoni sesuai Edge Function get-video-testimoni & TestiVideoPage
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.video_testimoni (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  winner_name TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'REAKSI',
  video_url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_video_testimoni_category ON public.video_testimoni (category);
CREATE INDEX IF NOT EXISTS idx_video_testimoni_created_at ON public.video_testimoni (created_at DESC);

CREATE OR REPLACE FUNCTION public.set_video_testimoni_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_video_testimoni_updated_at ON public.video_testimoni;
CREATE TRIGGER trg_video_testimoni_updated_at
BEFORE UPDATE ON public.video_testimoni
FOR EACH ROW
EXECUTE FUNCTION public.set_video_testimoni_updated_at();

ALTER TABLE public.video_testimoni ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read video_testimoni" ON public.video_testimoni;
CREATE POLICY "Allow public read video_testimoni"
ON public.video_testimoni
FOR SELECT
USING (true);


