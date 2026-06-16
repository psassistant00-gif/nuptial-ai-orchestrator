-- Migration: 0005_agent_actions
-- Creates the pspl_agent_actions table for the permissioned agent action system

CREATE TABLE IF NOT EXISTS "pspl_agent_actions" (
  "id"           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name"         TEXT NOT NULL,
  "description"  TEXT,
  "level"        TEXT NOT NULL,
  "risk_score"   INTEGER NOT NULL DEFAULT 5,
  "entity_type"  TEXT NOT NULL,
  "entity_id"    TEXT NOT NULL,
  "wedding_id"   INTEGER REFERENCES "pspl_weddings"("id"),
  "payload"      JSONB NOT NULL DEFAULT '{}',
  "status"       TEXT NOT NULL DEFAULT 'pending',
  "created_by"   INTEGER REFERENCES "pspl_users"("id"),
  "approved_by"  INTEGER REFERENCES "pspl_users"("id"),
  "executed_at"  TIMESTAMP,
  "created_at"   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_actions_status ON "pspl_agent_actions"("status");
CREATE INDEX IF NOT EXISTS idx_agent_actions_wedding_id ON "pspl_agent_actions"("wedding_id");
CREATE INDEX IF NOT EXISTS idx_agent_actions_entity ON "pspl_agent_actions"("entity_type", "entity_id");
CREATE INDEX IF NOT EXISTS idx_agent_actions_created_at ON "pspl_agent_actions"("created_at" DESC);
