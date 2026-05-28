# Manual Browser Test

Use this during Operational Reliability Lock. Do not treat a route as passed until it survives a browser refresh.

## Accounts To Test

| Person / Account | Expected Role | Expected Result |
| --- | --- | --- |
| Pankhury | `admin` | Full internal access, admin panel, profit fields visible |
| Harsh | `admin` | Full internal access, admin panel, profit fields visible |
| Executive account | `wedding_planner_executive` | Operational routes only, no admin panel, no profit fields |

## Login And Session

| Test | Steps | Pass Criteria | Result |
| --- | --- | --- | --- |
| Admin login | Log in with Pankhury admin account | Redirects to `/workspace` | Pending |
| Harsh admin login | Log in with Harsh account | Redirects to `/workspace`; role resolves as `admin` | Pending |
| Executive login | Log in with executive account | Redirects to `/workspace`; role resolves as `wedding_planner_executive` | Pending |
| Refresh persistence | Press browser refresh on an authenticated route | User stays logged in; no login loop | Pending |
| Unapproved access | Try any non-approved/non-internal role if available | Access is blocked safely | Pending |

## Route Verification

Test each route after login and again after browser refresh.

| Route | Admin | Harsh Admin | Executive | Expected Result |
| --- | --- | --- | --- | --- |
| `/workspace` | Pending | Pending | Pending | Opens wedding workspace without crash |
| `/leads` | Pending | Pending | Pending | Opens lead pipeline without crash |
| `/tasks` | Pending | Pending | Pending | Opens task management without crash |
| `/vendors` | Pending | Pending | Pending | Opens vendor directory without crash |
| `/guests` | Pending | Pending | Pending | Opens guest management without crash |
| `/admin` | Pending | Pending | Pending | Admin opens; executive is redirected/blocked |
| `/dashboard` | Pending | Pending | Pending | Dashboard shows real operational data only |

## Admin Profit Visibility

| Test | Steps | Pass Criteria | Result |
| --- | --- | --- | --- |
| Admin profit form | Admin opens `/leads`, edits a lead | `Admin Profit View` is visible | Pending |
| Admin profit card | Admin views lead card/dashboard | Expected profit, margin, weighted profit are visible when data exists | Pending |
| Executive profit hidden | Executive opens `/leads` | Profit fields/chips are not visible | Pending |
| Executive admin route blocked | Executive opens `/admin` | User cannot view admin panel | Pending |

## Lead Edit Stress Test

Run this for Mihika & Pancham, Muskan & Shaurya, and Musa.

| Test | Steps | Pass Criteria | Result |
| --- | --- | --- | --- |
| Edit 2 fields | Change two lead fields, save, refresh | Both changes persist | Pending |
| Edit all key fields | Change client name, event type, event date, venue, budget, quote/profit if admin, stage, status, next action/date, notes | All saved fields persist after refresh | Pending |
| Next action task | Set or update next action/date | Matching task appears or updates in `/tasks` | Pending |
| No crash | Save and refresh repeatedly | No page crash, no stale values after refetch | Pending |

## Real Data Verification

| Record | Lead Exists | Next Action Exists | Task Exists | Refresh Persists | Dashboard/Priority Reflects Truth |
| --- | --- | --- | --- | --- | --- |
| Mihika & Pancham | Found by read-only DB check | Not found in current record | Not confirmed | Pending browser check | Pending browser check |
| Muskan & Shaurya | Found by read-only DB check | Not found in current record | Not confirmed | Pending browser check | Pending browser check |
| Musa | Found by read-only DB check | Found: `ps schedule the call and close it` | Found task ID 13 | Pending browser check | Pending browser check |
| Meha, if present | Not found by read-only DB check | Not applicable | Not applicable | Not applicable | Not applicable |

Read-only DB check timestamp: 2026-05-28. Do not create Meha unless a real record is provided. Do not create Mihika/Muskan tasks until a real next action is supplied.

## Daily Dashboard Truth Checks

| Area | Pass Criteria | Result |
| --- | --- | --- |
| Priority View | Shows only real pending tasks, overdue follow-ups, high-value/high-profit gaps, or missing next action gaps | Pending |
| Daily Digest | Does not show a clear state if real tasks/follow-ups exist | Pending |
| Admin Panel | No fake alerts, no fake progress, no fake budget | Pending |
| Dashboard cards | Values come from API/database data only | Pending |
