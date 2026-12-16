-- Tabel users berdasarkan struktur /test-data/preview-users.json & /users.json
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone TEXT NOT NULL UNIQUE,
  profile JSONB NOT NULL DEFAULT '{"name": null, "avatar_url": null}'::jsonb,
  bank_account JSONB NOT NULL DEFAULT '{"bank_name": null, "bank_account_holder": null, "bank_account_number": null}'::jsonb,
  balance BIGINT NOT NULL DEFAULT 0 CHECK (balance >= 0),
  points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0),
  gamification JSONB NOT NULL DEFAULT '{"xp": 0, "level": 1, "check_in_claimed": false}'::jsonb,
  admin_confirmation JSONB NOT NULL DEFAULT '{"status": false, "admin_name": null, "admin_note": null}'::jsonb,
  withdrawal_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  testimonials JSONB NOT NULL DEFAULT '[]'::jsonb,
  video_rewards JSONB NOT NULL DEFAULT '[]'::jsonb,
  notifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  welcome_bonus JSONB NOT NULL DEFAULT '{"claimed": false, "amount": 20000000, "claimed_at": null}'::jsonb,
  withdrawal_control JSONB NOT NULL DEFAULT '{"blocked": false, "blocked_at": null, "reason": null, "admin_confirmed": false}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_created_at ON public.users (created_at DESC);

CREATE OR REPLACE FUNCTION public.set_users_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.set_users_updated_at();

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Contoh data awal dari /test-data/preview-users.json (opsional, hapus komentar jika ingin dijalankan):
-- INSERT INTO public.users (
--   phone, profile, bank_account, balance, points, gamification,
--   admin_confirmation, withdrawal_history, testimonials, notifications,
--   welcome_bonus, withdrawal_control, created_at, updated_at
-- ) VALUES (
--   '6281111111111',
--   '{"name": "Colly CI Preview", "avatar_url": null}'::jsonb,
--   '{"bank_name": "BCA", "bank_account_holder": "Colly CI Preview", "bank_account_number": "1234567890"}'::jsonb,
--   1500000,
--   25,
--   '{"xp": 100, "level": 1, "check_in_claimed": false}'::jsonb,
--   '{"status": true, "admin_name": "Preview Admin", "admin_note": "Test fixture"}'::jsonb,
--   '[]'::jsonb,
--   '[]'::jsonb,
--   '[]'::jsonb,
--   '{"claimed": true, "amount": 20000000, "claimed_at": "2026-01-01T00:00:00.000Z"}'::jsonb,
--   '{"blocked": false, "blocked_at": null, "reason": null, "admin_confirmed": false}'::jsonb,
--   '2026-01-01T00:00:00.000Z',
--   '2026-01-01T00:00:00.000Z'
-- ) ON CONFLICT (phone) DO NOTHING;
