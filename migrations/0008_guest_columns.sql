-- 0008: pspl_guests columns the application schema (shared/schema.ts) reads and writes but that
-- migrations 0001-0007 never added. Without them every guest query fails with
-- `column "family_side" does not exist` on a database built from SQL migrations.
-- Additive and idempotent; existing rows get the same defaults the app schema declares.
-- Rollback (loses any data in these columns):
--   ALTER TABLE pspl_guests DROP COLUMN IF EXISTS arrival_status, DROP COLUMN IF EXISTS city, ... (each column below)

ALTER TABLE pspl_guests
  ADD COLUMN IF NOT EXISTS family_side text DEFAULT 'common',
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS vip_flag boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS special_handling_notes text,
  ADD COLUMN IF NOT EXISTS room_required boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS room_allocated text,
  ADD COLUMN IF NOT EXISTS pickup_required boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS drop_required boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS arrival_status text DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS departure_status text;
