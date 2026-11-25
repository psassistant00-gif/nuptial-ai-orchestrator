# Staging infrastructure: options and recommendation

Status: **recommendation only. Nothing was provisioned and no money was spent.** The Hostinger VPS was not inspected (no access from this session), so every VPS statement below is a requirement to check, not a finding.

## Facts checked on 2026-11-25
- Supabase: free-plan projects are **paused after about a week of too little database activity** (email warning a week before; data kept; restorable). Pro/Team projects never pause. Free database size cap: 0.5 GB per project (Supabase changelog title). Not verified: whether the free plan includes automated backups. Assume **no**, so take your own `pg_dump` before and after each test round. Sources: [pause FAQ](https://supabase.com/kb/faqs/platform/free-project-pausing), [size limit changelog](https://supabase.com/changelog/33121-relaxing-database-size-limit-on-free-plan-0-5-gb-database-size-per-project).
- Railway (docs table): Free $0 with $1/month usage credit, 0.5 GB RAM, 1 vCPU; Hobby $5/month with $5 usage credit; Pro $20/month. Usage above the credit is billed. Source: [Railway plans](https://docs.railway.com/pricing/plans). Confirm the account's actual plan before use.
- This app: one Node process (Express serving API + built client), Postgres via `DATABASE_URL`, Supabase Auth over HTTPS. A staging load of a few users fits in 0.5 GB RAM / 1 vCPU; the 2.1 MB main bundle is served as static files.

## Options
| | A. Supabase free + app on existing Hostinger VPS | B. Supabase free + app on Railway | C. Everything on the VPS (self-hosted Postgres + auth) |
|---|---|---|---|
| New spend | none | $0 on Free plan if usage stays under the $1 credit; otherwise Hobby $5/month (**needs your confirmation**) | none |
| Real Supabase Auth tested | yes | yes | **no** (different auth; invalidates the test) |
| Isolation from Hermes | only if run as separate container + user + port + subdomain; needs VPS audit | strong (separate platform) | weakest |
| Private HTTPS URL | reverse proxy (Caddy/nginx) + certificate, restrict by IP / basic-auth / tunnel | Railway-generated HTTPS URL; restrict by app-level allow-list | as A |
| Risks | noisy neighbour on Hermes; VPS patching is on us | free credit may run out; sleeps/limits | not representative of production |
| Maintainability | medium | high | low |

## Recommendation
1. **Database and auth: Supabase free project (new, non-production).** Keep it alive by using it during testing; accept pausing between rounds. Take a `pg_dump` before every round.
2. **App host: decide after the VPS audit.** If the audit shows spare RAM (>= 1 GB free), spare disk, a supported OS and a way to run a separate container with its own network, use **A** (no new bill). If not, or if isolation cannot be proven, use **B** on the Railway Free plan and ask for confirmation before moving to Hobby.
3. Do **not** choose C.
4. Production later: Supabase Pro (never pauses, backups) is the likely first real cost. Decide at the production gate, not now.

## VPS audit checklist (read-only; the founder or Hermes operator runs it, or grants access)
`uname -a; cat /etc/os-release; free -h; df -h; nproc; uptime; docker ps --format '{{.Names}} {{.Image}} {{.Ports}}'; ss -tlnp; systemctl list-units --type=service --state=running | head -40; ufw status; ls /etc/caddy /etc/nginx 2>/dev/null`
Paste the output (remove anything secret). Decision rules: separate user and container for staging; bind only 127.0.0.1 behind a reverse proxy; no shared env files with Hermes; staging `.env` mode 600 owned by the staging user; no access to Hermes data directories; firewall unchanged except 443.

## Private URL options (all free; choose with the VPS audit)
- Reverse proxy with HTTPS plus HTTP basic auth in front of the whole app (blocks scanners; guests still need their own link, so use it only for the founder test round), or
- A Cloudflare tunnel with an access policy limited to named emails (check the current free-plan terms first), or
- IP allow-list of the founder's networks (breaks on mobile data; poor fit for iPhone testing).
The app itself is already protected by login, but unauthenticated guest and couple pages are public by design, so an outer gate is advisable for a round that uses even synthetic data.
