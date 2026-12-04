-- creatorgoblin content store. Additive only: the DM tables are not touched.
-- Agents upsert documents and append updates. The studio reads both.

CREATE TABLE IF NOT EXISTS hub_documents (
  section TEXT NOT NULL,
  key TEXT NOT NULL,
  title TEXT,
  body TEXT NOT NULL,
  source TEXT,
  sample INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (section, key)
);

CREATE TABLE IF NOT EXISTS hub_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent TEXT NOT NULL,
  kind TEXT NOT NULL,
  section TEXT,
  title TEXT,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS hub_updates_by_time ON hub_updates (created_at);
