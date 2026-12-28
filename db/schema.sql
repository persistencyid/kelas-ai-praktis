CREATE TABLE IF NOT EXISTS batches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  start_date TEXT NOT NULL,
  seat_total INTEGER NOT NULL DEFAULT 30,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE SEQUENCE IF NOT EXISTS reg_code_b1_seq START 1;

CREATE TABLE IF NOT EXISTS registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id TEXT NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  access_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  city TEXT NOT NULL,
  occupation TEXT NOT NULL DEFAULT '',
  selected_path TEXT NOT NULL CHECK (selected_path IN ('A', 'B')),
  device TEXT NOT NULL DEFAULT '',
  experience TEXT NOT NULL DEFAULT '',
  goal TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  admin_note TEXT NOT NULL DEFAULT '',
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (batch_id, whatsapp)
);

CREATE INDEX IF NOT EXISTS idx_registrations_batch_status
  ON registrations (batch_id, status);

CREATE INDEX IF NOT EXISTS idx_registrations_created_at
  ON registrations (created_at DESC);

INSERT INTO batches (id, name, start_date, seat_total, is_open)
VALUES ('batch-1-2027', 'Batch 1', '5 Januari 2027', 30, TRUE)
ON CONFLICT (id) DO NOTHING;
