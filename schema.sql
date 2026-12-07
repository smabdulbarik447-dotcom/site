-- ================================================================
--  Neon (Postgres) স্কিমা — NGO ঋণ পোর্টাল
--  Neon ড্যাশবোর্ডের SQL Editor-এ এটি একবার রান করুন,
--  অথবা ডিপ্লয়ের পর /api/init-db একবার কল করুন।
-- ================================================================

CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  phone      TEXT UNIQUE NOT NULL,
  name       TEXT NOT NULL,
  pass_hash  TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS loans (
  id         SERIAL PRIMARY KEY,
  app_id     TEXT UNIQUE NOT NULL,
  phone      TEXT NOT NULL,
  status     TEXT DEFAULT 'নতুন',
  data       JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_loans_phone ON loans(phone);

CREATE TABLE IF NOT EXISTS settings (
  id   INT PRIMARY KEY DEFAULT 1,
  data JSONB NOT NULL DEFAULT '{}'::jsonb
);

INSERT INTO settings (id, data) VALUES (1, '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;
