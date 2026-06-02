-- Migration 0004: align database with shared/schema.ts canonical tables
-- Adds tables that exist in shared/schema.ts but are not yet present in migrations.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- shared/schema.ts export: telegramTemplates
CREATE TABLE IF NOT EXISTS "pspl_telegram_templates" (
  "id" serial PRIMARY KEY,
  "name" text NOT NULL,
  "message_type" text NOT NULL,
  "template" text NOT NULL,
  "variables" text[],
  "is_active" boolean DEFAULT true,
  "created_at" timestamp DEFAULT now()
);

-- shared/schema.ts export: telegramMessages
CREATE TABLE IF NOT EXISTS "pspl_telegram_messages" (
  "id" serial PRIMARY KEY,
  "wedding_id" integer NOT NULL REFERENCES "pspl_weddings"("id"),
  "guest_id" integer REFERENCES "pspl_guests"("id"),
  "message" text NOT NULL,
  "message_type" text NOT NULL,
  "status" text DEFAULT 'pending',
  "telegram_chat_id" text,
  "sent_at" timestamp,
  "created_at" timestamp DEFAULT now()
);

-- shared/schema.ts export: clientAccess
CREATE TABLE IF NOT EXISTS "pspl_client_access" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "client_email" text NOT NULL,
  "lead_id" uuid REFERENCES "pspl_leads_pipeline"("id"),
  "access_token" text NOT NULL,
  "permissions" jsonb,
  "expires_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL
);

-- shared/schema.ts export: clientDocuments
CREATE TABLE IF NOT EXISTS "pspl_client_documents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "lead_id" uuid REFERENCES "pspl_leads_pipeline"("id"),
  "document_type" text NOT NULL,
  "file_name" text NOT NULL,
  "file_path" text NOT NULL,
  "uploaded_by" text,
  "status" text DEFAULT 'pending',
  "created_at" timestamp DEFAULT now() NOT NULL
);

-- shared/schema.ts export: screenshotLogs
CREATE TABLE IF NOT EXISTS "pspl_screenshot_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" integer REFERENCES "pspl_users"("id"),
  "screen_name" text,
  "timestamp" timestamp DEFAULT now() NOT NULL,
  "trigger_type" text,
  "possible_content_hash" text,
  "image_url" text,
  "ai_flag" text,
  "reviewed" boolean DEFAULT false,
  "user_agent" text,
  "ip_address" text
);

-- shared/schema.ts export: clientAccessLogs
CREATE TABLE IF NOT EXISTS "pspl_client_access_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "lead_id" uuid REFERENCES "pspl_leads_pipeline"("id"),
  "session_id" text NOT NULL,
  "page_url" text,
  "action" text,
  "element" text,
  "coordinates" jsonb,
  "time_spent" integer,
  "timestamp" timestamp DEFAULT now() NOT NULL
);

-- shared/schema.ts export: securityAlerts
CREATE TABLE IF NOT EXISTS "pspl_security_alerts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "alert_type" text NOT NULL,
  "severity" text NOT NULL,
  "user_id" integer REFERENCES "pspl_users"("id"),
  "message" text NOT NULL,
  "metadata" jsonb,
  "resolved" boolean DEFAULT false,
  "resolved_by" integer REFERENCES "pspl_users"("id"),
  "resolved_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL
);
