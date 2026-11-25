# Backup and rollback procedures

## Before any migration or test round (staging and production)
1. `pg_dump --no-owner --format=custom "$DATABASE_URL" -f nuptial-$(date +%F-%H%M).dump` (store outside the repo, never commit; contains personal data on real systems).
2. Run the schema check in `PILOT_DEPLOYMENT.md`. Apply only reported-missing migrations from `migrations/`, each once. Migrations 0006-0009 are idempotent and additive.
3. Never run `npm run db:push` (drops foreign keys and unique constraints).

## Restore
- Whole database: create an empty project/database, `pg_restore --no-owner -d "$NEW_URL" file.dump`, point `DATABASE_URL` at it, redeploy. Verify with the schema check.
- Single wedding: not automated (backlog). Restore into a scratch database and copy rows by hand.
- Test the restore on a scratch database **before** relying on it. Not yet done in this project.

## Rollback by layer
| Layer | Rollback |
|---|---|
| Feature exposure | set `ENABLE_GUEST_EXPERIENCE=false` and `ENABLE_COUPLE_PORTAL=false`; routes unmount, staff app unchanged |
| App version | redeploy the previous git commit (all commits are on `claude/guest-experience-module`); client flags `VITE_*` need a rebuild |
| Schema | migrations are additive; rollback notes are at the top of each file; prefer restoring the dump over hand-reversing |
| A leaked guest link | planner **Revoke**; links are one-live-per-guest and revocable |
| A leaked couple sign-in link | single-use; create a new one; if the session may be exposed, remove the couple's Supabase user and recreate |
| Secrets | rotate `GE_SIGNING_SECRET` (invalidates signed photo URLs only), Supabase service-role key, DB password; redeploy |
| Supabase free project paused | restore from the dashboard; data is kept |

## Backups on Supabase free
Not verified that the free plan has automated backups; treat as none. Take your own dumps.
