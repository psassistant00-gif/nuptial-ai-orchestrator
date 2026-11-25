-- 0009: Row Level Security deny-all on every pspl_* table.
--
-- WHY: on Supabase, tables in the `public` schema are reachable through the auto-generated REST API
-- with the project's public (anon) key, which ships inside the web app's JavaScript. Without RLS,
-- anyone holding that key could read or write guest lists, payments and personal links directly,
-- bypassing every check in this server. With RLS enabled and NO policies, the anon and
-- authenticated roles get zero rows and cannot write.
--
-- IMPACT ON THE APP: none. The server connects with the database owner (DATABASE_URL, role
-- `postgres`), which bypasses RLS. If DATABASE_URL ever points at a restricted role, grant it
-- BYPASSRLS or add explicit policies before applying.
-- Do not add policies for anon/authenticated unless a feature genuinely needs direct client access.
--
-- Idempotent. Rollback: ALTER TABLE <t> DISABLE ROW LEVEL SECURITY; (per table)

DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE 'pspl\_%' ESCAPE '\'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;
