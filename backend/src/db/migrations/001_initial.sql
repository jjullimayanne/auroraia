CREATE TABLE IF NOT EXISTS settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS contacts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  phone         TEXT NOT NULL UNIQUE,
  whatsapp_id   TEXT,
  aliases       TEXT,
  created_at    TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS messages (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id      INTEGER REFERENCES contacts(id),
  direction       TEXT CHECK(direction IN ('in', 'out')) NOT NULL,
  body            TEXT NOT NULL,
  is_read         INTEGER DEFAULT 0,
  whatsapp_msg_id TEXT UNIQUE,
  received_at     TEXT DEFAULT (datetime('now')),
  created_at      TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_messages_recent ON messages(received_at DESC);

CREATE TABLE IF NOT EXISTS tasks (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  position      INTEGER NOT NULL,
  text          TEXT NOT NULL,
  status        TEXT CHECK(status IN ('pending', 'done')) DEFAULT 'pending',
  created_at    TEXT DEFAULT (datetime('now')),
  completed_at  TEXT
);

CREATE TABLE IF NOT EXISTS events (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  google_id     TEXT UNIQUE,
  title         TEXT NOT NULL,
  description   TEXT,
  location      TEXT,
  start_at      TEXT NOT NULL,
  end_at        TEXT NOT NULL,
  all_day       INTEGER DEFAULT 0,
  synced_at     TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_events_start ON events(start_at);

CREATE TABLE IF NOT EXISTS news (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  title         TEXT NOT NULL,
  source        TEXT,
  url           TEXT NOT NULL UNIQUE,
  published_at  TEXT,
  fetched_at    TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS weather_cache (
  id            INTEGER PRIMARY KEY CHECK (id = 1),
  city          TEXT DEFAULT 'São Paulo',
  temp          REAL,
  feels_like    REAL,
  humidity      INTEGER,
  condition     TEXT,
  icon          TEXT,
  fetched_at    TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO settings (key, value) VALUES
  ('assistant_name', 'Aurora'),
  ('wake_word', 'aurora'),
  ('weather_city', 'São Paulo'),
  ('weather_lat', '-23.5505'),
  ('weather_lon', '-46.6333'),
  ('news_category', 'technology'),
  ('news_language', 'pt');
