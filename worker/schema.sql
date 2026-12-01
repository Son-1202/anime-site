-- D1 schema for commission requests. Apply with:
--   npx wrangler d1 execute commissions --remote --file=worker/schema.sql
CREATE TABLE IF NOT EXISTS commissions (
  id          TEXT PRIMARY KEY,
  created_at  TEXT NOT NULL,
  services    TEXT NOT NULL,
  speed       TEXT NOT NULL DEFAULT 'standard',
  budget      TEXT,
  deadline    TEXT,
  brief       TEXT NOT NULL,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  contact     TEXT,
  files       TEXT NOT NULL DEFAULT '[]',
  ip          TEXT,
  status      TEXT NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS idx_commissions_created ON commissions (created_at);
