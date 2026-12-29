-- Auto-created on first API request, or run manually in Neon / Supabase SQL Editor
CREATE TABLE IF NOT EXISTS rsvps (
  id TEXT PRIMARY KEY,
  guest_name TEXT NOT NULL,
  attending BOOLEAN NOT NULL,
  adults INTEGER NOT NULL DEFAULT 0,
  kids INTEGER NOT NULL DEFAULT 0,
  contact TEXT NOT NULL DEFAULT '',
  dietary TEXT NOT NULL DEFAULT '',
  wish TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
