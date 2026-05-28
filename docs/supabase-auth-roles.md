# Supabase Auth Roles

PSPL Orchestrator reads roles from Supabase Auth metadata. The server checks `app_metadata.role` first, then `user_metadata.role`.

Use one of these exact role values:

- `admin`
- `partner`
- `wedding_planner_executive`
- `client`
- `vendor`

Legacy aliases are temporarily mapped as follows: `super_admin` -> `admin`, `planner` and `hospitality` -> `wedding_planner_executive`, `finance` -> `wedding_planner_executive`, and `read_only`/`viewer` -> `client`.

## Required Metadata Format

Preferred server-controlled format:

```json
{
  "app_metadata": {
    "role": "wedding_planner_executive",
    "assignedWeddingIds": ["1"]
  }
}
```

Acceptable user metadata fallback:

```json
{
  "user_metadata": {
    "role": "wedding_planner_executive",
    "assignedWeddingIds": ["1"]
  }
}
```

For `client` and `vendor` users, set `assignedWeddingIds` to only the wedding IDs they should access. `admin`, `partner`, and `wedding_planner_executive` can access the operational workspace.

## Internal Demo User References

These are references only. Create the actual Supabase Auth users manually or through a controlled admin flow; do not commit passwords or invitation links.

| Person | Role | Notes |
| --- | --- | --- |
| Pankhury | `admin` | PSPL owner/admin |
| Harsh | `partner` | Partner operations access |
| Prabhakar | `wedding_planner_executive` | Internal planning team |
| Shah | `wedding_planner_executive` | Internal planning team |
| Mihika/Pancham | `client` | Assign to Mihika & Pancham wedding only |
| Dummy Decorator | `vendor` | Assign to relevant wedding/vendor tasks only |

## Production Safety

- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend.
- Frontend must use only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- `LOCAL_PREVIEW_AUTH=true` is local-only and ignored in production.
