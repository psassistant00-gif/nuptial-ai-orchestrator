-- 0007: tables the application (shared/schema.ts) uses but migrations 0001-0006 never created.
--
-- Until now these existed only if someone ran `drizzle-kit push`. DO NOT run `db:push` on a
-- database built from these SQL migrations: push drops the foreign keys and unique constraints
-- (users.email/username, GE guest-token hash) because shared/schema.ts does not declare them.
--
-- Additive and idempotent. No FKs to anything except weddings (matching the app's declared shape).
-- Rollback (only if the tables hold no data you need):
--   DROP TABLE IF EXISTS pspl_ai_notes, pspl_budgets, pspl_consultation_leads, pspl_leads, pspl_payment_schedule;

CREATE TABLE IF NOT EXISTS pspl_ai_notes (
  id serial PRIMARY KEY,
  raw_input text NOT NULL,
  parsed_output jsonb,
  linked_lead_id integer,
  linked_wedding_id integer,
  action_items jsonb,
  follow_up_date date,
  created_by text,
  created_at timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pspl_budgets (
  id serial PRIMARY KEY,
  wedding_id integer NOT NULL REFERENCES pspl_weddings(id),
  total_client_budget integer,
  planning_fee integer,
  planning_fee_paid integer DEFAULT 0,
  vendor_budget integer,
  total_vendor_paid integer DEFAULT 0,
  total_vendor_due integer DEFAULT 0,
  profit_margin integer,
  notes text,
  updated_at timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pspl_consultation_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  email text,
  wedding_date date,
  guest_count integer,
  destination text,
  budget text,
  status text NOT NULL DEFAULT 'new_lead',
  source text,
  assigned_to text,
  notes text,
  discovery_call_date timestamp,
  consultation_date timestamp,
  payment_status text DEFAULT 'pending',
  payment_amount integer,
  payment_ref text,
  report_notes text,
  proposal_sent_at timestamp,
  lost_reason text,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pspl_leads (
  id serial PRIMARY KEY,
  bride_name text NOT NULL,
  groom_name text NOT NULL,
  family_name text,
  phone text,
  email text,
  lead_source text DEFAULT 'other',
  wedding_city text,
  wedding_destination text,
  expected_date_from date,
  expected_date_to date,
  budget_min integer,
  budget_max integer,
  status text NOT NULL DEFAULT 'new',
  lead_temperature text DEFAULT 'cold',
  planning_fee_quoted integer,
  next_follow_up_date date,
  last_interaction_summary text,
  notes text,
  assigned_to integer,
  created_at timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pspl_payment_schedule (
  id serial PRIMARY KEY,
  wedding_id integer REFERENCES pspl_weddings(id),
  lead_id integer,
  type text NOT NULL DEFAULT 'other',
  description text,
  amount integer NOT NULL DEFAULT 0,
  paid_amount integer DEFAULT 0,
  due_date date,
  status text NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamp DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_payment_schedule_wedding ON pspl_payment_schedule(wedding_id);
