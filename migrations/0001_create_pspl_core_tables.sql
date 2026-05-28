CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS "pspl_users" (
  "id" serial PRIMARY KEY,
  "username" text NOT NULL UNIQUE,
  "password" text NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "role" text NOT NULL DEFAULT 'client',
  "assigned_events" text[],
  "permissions" jsonb,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_weddings" (
  "id" serial PRIMARY KEY,
  "title" text NOT NULL,
  "groom_name" text NOT NULL,
  "bride_name" text NOT NULL,
  "start_date" date NOT NULL,
  "end_date" date NOT NULL,
  "venue" text NOT NULL,
  "total_guests" integer DEFAULT 0,
  "status" text NOT NULL DEFAULT 'planning',
  "planner_id" integer REFERENCES "pspl_users"("id"),
  "client_id" integer REFERENCES "pspl_users"("id"),
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_events" (
  "id" serial PRIMARY KEY,
  "wedding_id" integer NOT NULL REFERENCES "pspl_weddings"("id"),
  "name" text NOT NULL,
  "day" integer NOT NULL,
  "start_time" text NOT NULL,
  "end_time" text NOT NULL,
  "decor_theme" text,
  "expected_guests" integer DEFAULT 0,
  "status" text DEFAULT 'planned',
  "notes" text,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_guests" (
  "id" serial PRIMARY KEY,
  "wedding_id" integer NOT NULL REFERENCES "pspl_weddings"("id"),
  "name" text NOT NULL,
  "email" text,
  "phone" text,
  "family_size" integer DEFAULT 1,
  "rsvp_status" text DEFAULT 'pending',
  "dietary_preferences" text,
  "notes" text,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_guest_events" (
  "id" serial PRIMARY KEY,
  "guest_id" integer NOT NULL REFERENCES "pspl_guests"("id"),
  "event_id" integer NOT NULL REFERENCES "pspl_events"("id"),
  "attending" boolean DEFAULT false
);

CREATE TABLE IF NOT EXISTS "pspl_vendors" (
  "id" serial PRIMARY KEY,
  "name" text NOT NULL,
  "category" text NOT NULL,
  "contact_person" text,
  "phone" text,
  "email" text,
  "address" text,
  "status" text DEFAULT 'pending',
  "notes" text,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_wedding_vendors" (
  "id" serial PRIMARY KEY,
  "wedding_id" integer NOT NULL REFERENCES "pspl_weddings"("id"),
  "vendor_id" integer NOT NULL REFERENCES "pspl_vendors"("id"),
  "event_id" integer REFERENCES "pspl_events"("id"),
  "contract_amount" integer,
  "status" text DEFAULT 'assigned',
  "notes" text,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_tasks" (
  "id" serial PRIMARY KEY,
  "wedding_id" integer NOT NULL REFERENCES "pspl_weddings"("id"),
  "event_id" integer REFERENCES "pspl_events"("id"),
  "title" text NOT NULL,
  "description" text,
  "assigned_to" integer REFERENCES "pspl_users"("id"),
  "due_date" date,
  "priority" text DEFAULT 'medium',
  "status" text DEFAULT 'pending',
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_files" (
  "id" serial PRIMARY KEY,
  "wedding_id" integer NOT NULL REFERENCES "pspl_weddings"("id"),
  "event_id" integer REFERENCES "pspl_events"("id"),
  "vendor_id" integer REFERENCES "pspl_vendors"("id"),
  "file_name" text NOT NULL,
  "file_type" text NOT NULL,
  "file_url" text NOT NULL,
  "file_size" integer,
  "uploaded_by" integer REFERENCES "pspl_users"("id"),
  "category" text,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_budget_items" (
  "id" serial PRIMARY KEY,
  "wedding_id" integer NOT NULL REFERENCES "pspl_weddings"("id"),
  "vendor_id" integer REFERENCES "pspl_vendors"("id"),
  "event_id" integer REFERENCES "pspl_events"("id"),
  "category" text NOT NULL,
  "description" text NOT NULL,
  "estimated_cost" integer,
  "actual_cost" integer,
  "paid_amount" integer DEFAULT 0,
  "status" text DEFAULT 'pending',
  "notes" text,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_payments" (
  "id" serial PRIMARY KEY,
  "wedding_id" integer NOT NULL REFERENCES "pspl_weddings"("id"),
  "vendor_id" integer REFERENCES "pspl_vendors"("id"),
  "budget_item_id" integer REFERENCES "pspl_budget_items"("id"),
  "amount" integer NOT NULL,
  "payment_date" date NOT NULL,
  "payment_method" text,
  "transaction_id" text,
  "notes" text,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pspl_leads_pipeline" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "client_name" text NOT NULL,
  "contact_email" text,
  "contact_phone" text,
  "event_type" text,
  "event_date" date,
  "budget_estimate" numeric,
  "current_stage" text,
  "probability" numeric,
  "status" text,
  "source" text,
  "notes" text,
  "last_contact_date" timestamp,
  "next_follow_up_date" timestamp,
  "assigned_planner" integer REFERENCES "pspl_users"("id"),
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "pspl_pnl_entries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "event_name" text,
  "lead_id" uuid REFERENCES "pspl_leads_pipeline"("id"),
  "revenue" numeric,
  "expenses" numeric,
  "net_profit" numeric,
  "profit_margin" numeric,
  "date_range" text,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "pspl_activity_logs" (
  "id" serial PRIMARY KEY,
  "actor_user_id" integer REFERENCES "pspl_users"("id"),
  "action" text NOT NULL,
  "entity_type" text NOT NULL,
  "entity_id" text NOT NULL,
  "wedding_id" integer REFERENCES "pspl_weddings"("id"),
  "before" jsonb,
  "after" jsonb,
  "metadata" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "pspl_weddings_created_at_idx" ON "pspl_weddings" ("created_at");
CREATE INDEX IF NOT EXISTS "pspl_guests_wedding_id_idx" ON "pspl_guests" ("wedding_id");
CREATE INDEX IF NOT EXISTS "pspl_tasks_wedding_id_idx" ON "pspl_tasks" ("wedding_id");
CREATE INDEX IF NOT EXISTS "pspl_vendors_created_at_idx" ON "pspl_vendors" ("created_at");
CREATE INDEX IF NOT EXISTS "pspl_wedding_vendors_wedding_id_idx" ON "pspl_wedding_vendors" ("wedding_id");
CREATE INDEX IF NOT EXISTS "pspl_activity_logs_wedding_id_idx" ON "pspl_activity_logs" ("wedding_id");
CREATE INDEX IF NOT EXISTS "pspl_activity_logs_entity_idx" ON "pspl_activity_logs" ("entity_type", "entity_id");
CREATE INDEX IF NOT EXISTS "pspl_activity_logs_created_at_idx" ON "pspl_activity_logs" ("created_at");
CREATE INDEX IF NOT EXISTS "pspl_activity_logs_wedding_created_at_idx" ON "pspl_activity_logs" ("wedding_id", "created_at");
