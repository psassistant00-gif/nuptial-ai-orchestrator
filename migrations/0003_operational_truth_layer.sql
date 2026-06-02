ALTER TABLE "pspl_weddings"
  ADD COLUMN IF NOT EXISTS "client_preference" text,
  ADD COLUMN IF NOT EXISTS "communication_preference" text,
  ADD COLUMN IF NOT EXISTS "decision_maker" text,
  ADD COLUMN IF NOT EXISTS "important_notes" text,
  ADD COLUMN IF NOT EXISTS "risk_notes" text;

ALTER TABLE "pspl_vendors"
  ADD COLUMN IF NOT EXISTS "reliability_notes" text;

ALTER TABLE "pspl_budget_items"
  ADD COLUMN IF NOT EXISTS "payment_due_date" date,
  ADD COLUMN IF NOT EXISTS "payment_status" text DEFAULT 'pending';

ALTER TABLE "pspl_leads_pipeline"
  ADD COLUMN IF NOT EXISTS "event_dates" jsonb,
  ADD COLUMN IF NOT EXISTS "owner" text,
  ADD COLUMN IF NOT EXISTS "proposal_sent_at" timestamp,
  ADD COLUMN IF NOT EXISTS "won_lost_reason" text,
  ADD COLUMN IF NOT EXISTS "client_preference" text,
  ADD COLUMN IF NOT EXISTS "communication_preference" text,
  ADD COLUMN IF NOT EXISTS "decision_maker" text,
  ADD COLUMN IF NOT EXISTS "important_notes" text,
  ADD COLUMN IF NOT EXISTS "risk_notes" text;
