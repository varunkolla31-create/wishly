-- 010: abuse reports submitted from /report and the in-page report link.
--
-- Additive only. Reports carry the reported URL, a reason code, optional
-- details and an optional reporter address. No IP or user agent is stored; the
-- limiter keeps a salted hash in memory / its own store.

CREATE TABLE IF NOT EXISTS abuse_reports (
  id             TEXT PRIMARY KEY,
  page_url       TEXT NOT NULL,
  reason         TEXT NOT NULL,
  details        TEXT,
  reporter_email TEXT,
  status         TEXT NOT NULL DEFAULT 'open',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS abuse_reports_created_idx
  ON abuse_reports (created_at DESC);

CREATE INDEX IF NOT EXISTS abuse_reports_status_idx
  ON abuse_reports (status, created_at DESC);
