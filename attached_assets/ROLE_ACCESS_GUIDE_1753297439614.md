
# 🛡️ Nuptial AI Orchestrator — Role-Based Access Setup (SOP)

## 👤 Roles

| Role     | Access Level |
|----------|--------------|
| admin    | Full access to all dashboards, users, leads, P&L |
| planner  | Access only to assigned leads, tasks, guests     |
| finance  | Can view budgets, payments, P&L only             |
| viewer   | Read-only (interns or support)                   |

---

## 🔧 Setup (Supabase)

1. Add a `user_roles` table with `user_id`, `role`, and `assigned_events`
2. On user signup or admin assignment, insert appropriate role
3. In frontend, restrict pages with:

```tsx
if (user?.user_metadata?.role !== 'admin') {
  return <AccessDenied />;
}
```

---

## 🚀 Future Client Beta (Optional)

- Create a separate `client_roles` table
- Grant access only to specific views (e.g. RSVP, schedule)
