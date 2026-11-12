-- Migration: 0006_guest_experience
-- Guest Experience module (docs/GUEST_EXPERIENCE_SPEC.md).
-- wedding_id / guest_id / event_id carry NO foreign keys to core pspl_* tables on
-- purpose: existence is enforced in the service layer. Safe to run repeatedly.

CREATE TABLE IF NOT EXISTS "pspl_ge_guest_access" (
  "id"           SERIAL PRIMARY KEY,
  "wedding_id"   INTEGER NOT NULL,
  "guest_id"     INTEGER NOT NULL,
  "token_hash"   TEXT NOT NULL UNIQUE,
  "expires_at"   TIMESTAMP NOT NULL,
  "revoked_at"   TIMESTAMP,
  "last_seen_at" TIMESTAMP,
  "created_by"   TEXT,
  "created_at"   TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ge_access_guest ON "pspl_ge_guest_access"("wedding_id", "guest_id");

CREATE TABLE IF NOT EXISTS "pspl_ge_event_details" (
  "event_id"    INTEGER PRIMARY KEY,
  "wedding_id"  INTEGER NOT NULL,
  "venue"       TEXT,
  "dress_code"  TEXT,
  "description" TEXT,
  "map_url"     TEXT
);

CREATE TABLE IF NOT EXISTS "pspl_ge_travel" (
  "id"             SERIAL PRIMARY KEY,
  "wedding_id"     INTEGER NOT NULL,
  "guest_id"       INTEGER NOT NULL,
  "direction"      TEXT NOT NULL,
  "mode"           TEXT NOT NULL DEFAULT 'flight',
  "carrier_number" TEXT,
  "scheduled_at"   TIMESTAMP,
  "travellers"     INTEGER NOT NULL DEFAULT 1,
  "needs_transfer" BOOLEAN NOT NULL DEFAULT FALSE,
  "status"         TEXT NOT NULL DEFAULT 'submitted',
  "vehicle"        TEXT,
  "driver_name"    TEXT,
  "driver_phone"   TEXT,
  "notes"          TEXT,
  "created_at"     TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at"     TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_ge_travel_guest_direction UNIQUE ("guest_id", "direction")
);
CREATE INDEX IF NOT EXISTS idx_ge_travel_wedding ON "pspl_ge_travel"("wedding_id");

CREATE TABLE IF NOT EXISTS "pspl_ge_announcements" (
  "id"           SERIAL PRIMARY KEY,
  "wedding_id"   INTEGER NOT NULL,
  "title"        TEXT NOT NULL,
  "body"         TEXT NOT NULL,
  "audience"     TEXT NOT NULL DEFAULT 'all',
  "pinned"       BOOLEAN NOT NULL DEFAULT FALSE,
  "status"       TEXT NOT NULL DEFAULT 'draft',
  "published_at" TIMESTAMP,
  "created_by"   TEXT,
  "created_at"   TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ge_announcements_wedding ON "pspl_ge_announcements"("wedding_id", "status");

CREATE TABLE IF NOT EXISTS "pspl_ge_announcement_reads" (
  "id"              SERIAL PRIMARY KEY,
  "announcement_id" INTEGER NOT NULL REFERENCES "pspl_ge_announcements"("id") ON DELETE CASCADE,
  "guest_id"        INTEGER NOT NULL,
  "read_at"         TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_ge_read UNIQUE ("announcement_id", "guest_id")
);

CREATE TABLE IF NOT EXISTS "pspl_ge_posts" (
  "id"           SERIAL PRIMARY KEY,
  "wedding_id"   INTEGER NOT NULL,
  "guest_id"     INTEGER NOT NULL,
  "parent_id"    INTEGER,
  "body"         TEXT NOT NULL,
  "status"       TEXT NOT NULL DEFAULT 'visible',
  "report_count" INTEGER NOT NULL DEFAULT 0,
  "created_at"   TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ge_posts_wedding ON "pspl_ge_posts"("wedding_id", "status");

CREATE TABLE IF NOT EXISTS "pspl_ge_photos" (
  "id"                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "wedding_id"        INTEGER NOT NULL,
  "guest_id"          INTEGER NOT NULL,
  "event_id"          INTEGER,
  "storage_key"       TEXT NOT NULL,
  "mime"              TEXT NOT NULL,
  "bytes"             INTEGER NOT NULL,
  "filter"            TEXT NOT NULL DEFAULT 'none',
  "caption"           TEXT,
  "share_with_guests" BOOLEAN NOT NULL DEFAULT FALSE,
  "status"            TEXT NOT NULL DEFAULT 'pending',
  "reviewed_at"       TIMESTAMP,
  "created_at"        TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ge_photos_wedding ON "pspl_ge_photos"("wedding_id", "status");

CREATE TABLE IF NOT EXISTS "pspl_ge_games" (
  "id"         SERIAL PRIMARY KEY,
  "wedding_id" INTEGER NOT NULL,
  "kind"       TEXT NOT NULL,
  "title"      TEXT NOT NULL,
  "questions"  JSONB NOT NULL DEFAULT '[]',
  "active"     BOOLEAN NOT NULL DEFAULT TRUE,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "pspl_ge_game_attempts" (
  "id"         SERIAL PRIMARY KEY,
  "wedding_id" INTEGER NOT NULL,
  "game_id"    INTEGER NOT NULL REFERENCES "pspl_ge_games"("id") ON DELETE CASCADE,
  "guest_id"   INTEGER NOT NULL,
  "score"      INTEGER NOT NULL,
  "max_score"  INTEGER NOT NULL,
  "answers"    JSONB NOT NULL DEFAULT '[]',
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_ge_attempt UNIQUE ("game_id", "guest_id")
);

CREATE TABLE IF NOT EXISTS "pspl_ge_requests" (
  "id"              SERIAL PRIMARY KEY,
  "wedding_id"      INTEGER NOT NULL,
  "guest_id"        INTEGER NOT NULL,
  "category"        TEXT NOT NULL DEFAULT 'other',
  "body"            TEXT NOT NULL,
  "status"          TEXT NOT NULL DEFAULT 'open',
  "assignee"        TEXT,
  "resolution_note" TEXT,
  "created_at"      TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at"      TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ge_requests_wedding ON "pspl_ge_requests"("wedding_id", "status");

CREATE TABLE IF NOT EXISTS "pspl_ge_rsvp_analyses" (
  "id"               SERIAL PRIMARY KEY,
  "wedding_id"       INTEGER NOT NULL,
  "guest_id"         INTEGER,
  "original_message" TEXT NOT NULL,
  "analysis"         JSONB NOT NULL,
  "engine"           TEXT NOT NULL DEFAULT 'fallback',
  "status"           TEXT NOT NULL DEFAULT 'proposed',
  "created_by"       TEXT,
  "applied_by"       TEXT,
  "created_at"       TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ge_rsvp_wedding ON "pspl_ge_rsvp_analyses"("wedding_id", "status");
