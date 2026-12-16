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

INSERT INTO public.video_testimoni (
  id,
  winner_name,
  location,
  category,
  video_url,
  thumbnail_url,
  duration,
  caption,
  created_at
) VALUES
  (
    'VID-001',
    'Rina Marlina',
    'Makassar',
    'REAKSI',
    'https://res.cloudinary.com/atj3tcu7/video/upload/v1796409778/zskaf7sf6elvkbqvwl82.mp4',
    'https://res.cloudinary.com/atj3tcu7/video/upload/so_1/v1796409778/zskaf7sf6elvkbqvwl82.jpg',
    '0:42',
    'Contoh video testimoni.',
    '2026-12-03T10:00:00+08:00'
  ),
  (
    'VID-002',
    'Belum diisi',
    'Belum diisi',
    'REAKSI',
    'https://res.cloudinary.com/atj3tcu7/video/upload/v1796409778/jetpipqzhzpxvubatbta.mp4',
    'https://res.cloudinary.com/atj3tcu7/video/upload/so_1/v1796409778/jetpipqzhzpxvubatbta.jpg',
    '0:42',
    'Video testimoni pemenang.',
    '2026-12-03T10:00:00+08:00'
  ),
  (
    'VID-003',
    'Belum diisi',
    'Belum diisi',
    'REAKSI',
    'https://res.cloudinary.com/atj3tcu7/video/upload/v1796409778/pa6pr3gtt6zuutxm7zyh.mp4',
    'https://res.cloudinary.com/atj3tcu7/video/upload/so_1/v1796409778/pa6pr3gtt6zuutxm7zyh.jpg',
    '0:42',
    'Video testimoni pemenang.',
    '2026-12-03T10:00:00+08:00'
  ),
  (
    'VID-004',
    'Belum diisi',
    'Belum diisi',
    'REAKSI',
    'https://res.cloudinary.com/atj3tcu7/video/upload/v1796409777/osya57nrhercwznqragu.mp4',
    'https://res.cloudinary.com/atj3tcu7/video/upload/so_1/v1796409777/osya57nrhercwznqragu.jpg',
    '0:42',
    'Video testimoni pemenang.',
    '2026-12-03T10:00:00+08:00'
  ),
  (
    'VID-005',
    'Belum diisi',
    'Belum diisi',
    'REAKSI',
    'https://res.cloudinary.com/atj3tcu7/video/upload/v1796409778/acewttwdq0ruwk6n77k4.mp4',
    'https://res.cloudinary.com/atj3tcu7/video/upload/so_1/v1796409778/acewttwdq0ruwk6n77k4.jpg',
    '0:42',
    'Video testimoni pemenang.',
    '2026-12-03T10:00:00+08:00'
  ),
  (
    'VID-006',
    'Belum diisi',
    'Belum diisi',
    'REAKSI',
    'https://res.cloudinary.com/atj3tcu7/video/upload/v1796409777/a5gwyk6jj1ym0lazlmhk.mp4',
    'https://res.cloudinary.com/atj3tcu7/video/upload/so_1/v1796409777/a5gwyk6jj1ym0lazlmhk.jpg',
    '0:42',
    'Video testimoni pemenang.',
    '2026-12-03T10:00:00+08:00'
  )
ON CONFLICT (id) DO NOTHING;

