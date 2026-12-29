-- Auto-created on first API request, or run manually via `turso db shell <db-name> < schema.sql`
CREATE TABLE IF NOT EXISTS rsvps (
  id TEXT PRIMARY KEY,
  guest_name TEXT NOT NULL,
  attending INTEGER NOT NULL,
  adults INTEGER NOT NULL DEFAULT 0,
  kids INTEGER NOT NULL DEFAULT 0,
  contact TEXT NOT NULL DEFAULT '',
  dietary TEXT NOT NULL DEFAULT '',
  wish TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
