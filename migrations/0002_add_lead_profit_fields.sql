ALTER TABLE "pspl_leads_pipeline"
  ADD COLUMN IF NOT EXISTS "expected_revenue" numeric,
  ADD COLUMN IF NOT EXISTS "estimated_cost" numeric,
  ADD COLUMN IF NOT EXISTS "expected_profit_amount" numeric,
  ADD COLUMN IF NOT EXISTS "expected_profit_percentage" numeric,
  ADD COLUMN IF NOT EXISTS "expected_weighted_profit" numeric,
  ADD COLUMN IF NOT EXISTS "profit_mode" text DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS "profit_notes" text;
