import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { apiRequest } from "@/lib/queryClient";
import { Bar, Btn, Card, Field, Notice, Pill, Shell, Stat, daysUntil, fmtDate, inr } from "@/luxe/ui";

type Wedding = { id: number; title: string; brideName: string; groomName: string; startDate: string; endDate: string; venue: string; status: string };
type Overview = {
  wedding: Wedding;
  itinerary: Array<{ id: number; name: string; day: number | null; startTime: string | null; endTime: string | null; venue?: string | null; expectedGuests?: number | null; status?: string | null }>;
  rsvp: { invited: number; confirmed: number; declined: number; pending: number; confirmedHeadcount: number; totalHeadcount: number };
  payments: { total: number; paid: number; outstanding: number; next: { description: string; amount: number; dueDate: string } | null };
  planning: { openTasks: number; completedTasks: number };
  vendors: Array<{ id: number; name: string; category: string; status: string }>;
};
type Guest = {
  id: number; name: string; email: string | null; phone: string | null; familySize: number | null; rsvpStatus: string;
  familySide: string | null; city: string | null; dietaryPreferences: string | null; roomRequired: boolean | null; pickupRequired: boolean | null;
};
type Payment = { id: number; type: string; description: string | null; amount: number; paidAmount: number | null; dueDate: string | null; status: string };

type Phase = "checking" | "signedOut" | "linkProblem" | "ready";
type Tab = "overview" | "itinerary" | "guests" | "payments";

const status = (e: unknown) => Number(/^(\d{3}):/.exec(String((e as Error)?.message))?.[1] || 0);
const base = (id: number) => `/api/couple/weddings/${id}`;

export default function CouplePortal() {
  const [phase, setPhase] = useState<Phase>("checking");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let live = true;
    (async () => {
      const q = new URLSearchParams(window.location.search);
      const tokenHash = q.get("token_hash");
      if (tokenHash) {
        // The token leaves the address bar immediately, whatever happens next.
        window.history.replaceState({}, "", "/couple");
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: (q.get("type") as "magiclink") || "magiclink" });
        if (!live) return;
        if (error) { setProblem("This sign-in link has expired or was already used. Ask your planner to send you a fresh one."); setPhase("linkProblem"); return; }
        setPhase("ready");
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (live) setPhase(data.session ? "ready" : "signedOut");
    })();
    return () => { live = false; };
  }, []);

  if (phase === "checking") return <Shell><Centered><p style={{ color: "var(--lx-muted)" }}>Opening your wedding space…</p></Centered></Shell>;
  if (phase === "linkProblem") return <Shell><Centered><Gate title="This link can't be used" body={problem} /></Centered></Shell>;
  if (phase === "signedOut") {
    return <Shell><Centered><Gate title="Your wedding space is private" body="Your planner at PS Premier Luxury sends you a personal sign-in link over WhatsApp. Open that link on this device to come in." /></Centered></Shell>;
  }
  return <Portal onSignedOut={() => setPhase("signedOut")} />;
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 24 }}><div style={{ maxWidth: 420, width: "100%", textAlign: "center" }}>{children}</div></div>;
}
function Gate({ title, body }: { title: string; body: string }) {
  return (
    <Card>
      <div className="lx-italic" style={{ color: "var(--lx-gold)", fontSize: 18 }}>PS Premier Luxury</div>
      <h1 className="lx-display" style={{ fontSize: 30, margin: "6px 0 10px" }}>{title}</h1>
      <p data-testid="couple-gate-message" style={{ color: "var(--lx-muted)", lineHeight: 1.55 }}>{body}</p>
    </Card>
  );
}

function Portal({ onSignedOut }: { onSignedOut: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [pickedId, setPickedId] = useState<number | null>(null);

  const weddings = useQuery<Wedding[]>({
    queryKey: ["couple", "weddings"],
    queryFn: () => apiRequest("/api/couple/weddings"),
    retry: false,
  });

  useEffect(() => {
    if (status(weddings.error) === 401) supabase.auth.signOut().finally(onSignedOut);
  }, [weddings.error, onSignedOut]);

  if (weddings.isLoading) return <Shell><Centered><p style={{ color: "var(--lx-muted)" }}>Loading…</p></Centered></Shell>;
  if (weddings.error || !weddings.data?.length) {
    const forbidden = status(weddings.error) === 403;
    return (
      <Shell>
        <Centered>
          <Gate
            title={forbidden ? "Not set up yet" : "We couldn't load your wedding"}
            body={forbidden ? "This account isn't linked to a wedding yet. Please ask your PSPL planner to invite you." : "Please try again in a moment."}
          />
          <div style={{ marginTop: 14 }}><Btn variant="ghost" onClick={() => supabase.auth.signOut().finally(onSignedOut)}>Sign out</Btn></div>
        </Centered>
      </Shell>
    );
  }

  const list = weddings.data;
  const wedding = list.find((w) => w.id === pickedId) || list[0];
  const left = daysUntil(wedding.startDate);

  const tabs: Array<[Tab, string]> = [["overview", "Overview"], ["itinerary", "Itinerary"], ["guests", "Guests"], ["payments", "Payments"]];

  return (
    <Shell>
      <header style={{ background: "linear-gradient(160deg,#541F32,#3E1524)", color: "#fff", padding: "28px 20px 22px" }}>
        <div style={{ maxWidth: 880, margin: "0 auto" }}>
          <div className="lx-italic" style={{ color: "#D9BE8E", fontSize: 18 }}>PS Premier Luxury</div>
          <h1 data-testid="couple-title" className="lx-display" style={{ fontSize: "clamp(32px,7vw,48px)", lineHeight: 1.05, margin: "4px 0 6px" }}>
            {wedding.brideName} &amp; {wedding.groomName}
          </h1>
          <p style={{ margin: 0, opacity: 0.9 }}>
            {fmtDate(wedding.startDate)}{wedding.endDate && wedding.endDate !== wedding.startDate ? ` – ${fmtDate(wedding.endDate)}` : ""} · {wedding.venue}
            {left !== null && left >= 0 ? <> · <strong>{left === 0 ? "today" : `${left} days to go`}</strong></> : null}
          </p>
          {list.length > 1 && (
            <div style={{ marginTop: 10, maxWidth: 320 }}>
              <select aria-label="Choose wedding" value={wedding.id} onChange={(e) => setPickedId(Number(e.target.value))} style={{ color: "#2A1A20" }}>
                {list.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
              </select>
            </div>
          )}
        </div>
      </header>

      <div role="navigation" aria-label="Sections" style={{ position: "sticky", top: 0, zIndex: 5, background: "var(--lx-bg)", borderBottom: "1px solid var(--lx-line)" }}>
        <div style={{ maxWidth: 880, margin: "0 auto", display: "flex", gap: 4, padding: "6px 12px", overflowX: "auto" }}>
          {tabs.map(([key, label]) => (
            <button key={key} data-testid={`tab-${key}`} aria-current={tab === key ? "page" : undefined} onClick={() => setTab(key)}
              style={{ minHeight: 44, padding: "0 16px", borderRadius: 999, border: 0, cursor: "pointer", fontWeight: 600, background: tab === key ? "var(--lx-wine)" : "transparent", color: tab === key ? "#fff" : "var(--lx-wine)" }}>
              {label}
            </button>
          ))}
          <span style={{ flex: 1 }} />
          <button onClick={() => supabase.auth.signOut().finally(onSignedOut)} style={{ minHeight: 44, border: 0, background: "transparent", color: "var(--lx-muted)", cursor: "pointer" }}>Sign out</button>
        </div>
      </div>

      <main style={{ maxWidth: 880, margin: "0 auto", padding: "18px 16px 64px" }}>
        {tab === "overview" && <OverviewTab id={wedding.id} goTo={setTab} />}
        {tab === "itinerary" && <ItineraryTab id={wedding.id} />}
        {tab === "guests" && <GuestsTab id={wedding.id} />}
        {tab === "payments" && <PaymentsTab id={wedding.id} />}
        <p style={{ marginTop: 28, fontSize: 12, color: "var(--lx-muted)", textAlign: "center" }}>
          Private to you and your PSPL planning team. Changes you make here are visible to your planner.
        </p>
      </main>
    </Shell>
  );
}

function useOverview(id: number) {
  return useQuery<Overview>({ queryKey: ["couple", id, "overview"], queryFn: () => apiRequest(`${base(id)}/overview`) });
}

function OverviewTab({ id, goTo }: { id: number; goTo: (t: Tab) => void }) {
  const { data, isLoading, error } = useOverview(id);
  if (isLoading) return <p>Loading…</p>;
  if (error || !data) return <Notice tone="bad">We couldn't load the overview. Please refresh.</Notice>;
  const { rsvp, payments, planning, vendors } = data;
  const done = planning.completedTasks, all = planning.completedTasks + planning.openTasks;
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))" }}>
        <Stat testId="stat-confirmed" label="Guests confirmed" value={rsvp.confirmed} sub={`${rsvp.confirmedHeadcount} people attending · ${rsvp.pending} awaiting reply`} />
        <Stat testId="stat-outstanding" label="Payments outstanding" value={inr(payments.outstanding)} sub={payments.next ? `Next: ${payments.next.description} ${inr(payments.next.amount)} by ${fmtDate(payments.next.dueDate)}` : "Nothing due"} />
        <Stat testId="stat-planning" label="Planning" value={all ? `${done}/${all}` : "—"} sub="tasks completed by your team" />
      </div>

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
          <h2 className="lx-display" style={{ fontSize: 24, margin: 0 }}>Guest replies</h2>
          <Btn variant="ghost" onClick={() => goTo("guests")}>Manage guests</Btn>
        </div>
        <div style={{ margin: "12px 0 8px" }}>
          <Bar parts={[{ value: rsvp.confirmed, color: "var(--lx-ok)", label: "Confirmed" }, { value: rsvp.declined, color: "var(--lx-bad)", label: "Declined" }, { value: rsvp.pending, color: "var(--lx-gold)", label: "Waiting" }]} />
        </div>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 13, color: "var(--lx-muted)" }}>
          <span>● Confirmed {rsvp.confirmed}</span><span>● Declined {rsvp.declined}</span><span>● Waiting {rsvp.pending}</span><span>{rsvp.invited} invited · {rsvp.totalHeadcount} people in total</span>
        </div>
      </Card>

      <Card>
        <h2 className="lx-display" style={{ fontSize: 24, margin: "0 0 8px" }}>Your team</h2>
        {vendors.length === 0 ? <p style={{ color: "var(--lx-muted)", margin: 0 }}>Your planner will add your vendors here as they are confirmed.</p> : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
            {vendors.map((v) => (
              <li key={v.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                <span><strong>{v.name}</strong> <span style={{ color: "var(--lx-muted)" }}>· {v.category}</span></span>
                <Pill tone={v.status === "contracted" || v.status === "confirmed" ? "ok" : "neutral"}>{v.status}</Pill>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function ItineraryTab({ id }: { id: number }) {
  const { data, isLoading, error } = useOverview(id);
  const byDay = useMemo(() => {
    const m = new Map<number, Overview["itinerary"]>();
    for (const e of data?.itinerary || []) m.set(e.day ?? 0, [...(m.get(e.day ?? 0) || []), e]);
    return Array.from(m.entries()).sort((a, b) => a[0] - b[0]);
  }, [data]);
  if (isLoading) return <p>Loading…</p>;
  if (error || !data) return <Notice tone="bad">We couldn't load the itinerary.</Notice>;
  if (!byDay.length) return <Card><p style={{ margin: 0, color: "var(--lx-muted)" }}>Your planner is still shaping the itinerary. It will appear here as soon as it is ready.</p></Card>;
  return (
    <div style={{ display: "grid", gap: 14 }}>
      {byDay.map(([day, events]) => (
        <Card key={day}>
          <h2 className="lx-display" style={{ fontSize: 24, margin: "0 0 8px" }}>{day ? `Day ${day}` : "Schedule"}</h2>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
            {events.map((e) => (
              <li key={e.id} data-testid="itinerary-event" style={{ display: "flex", gap: 14, alignItems: "baseline" }}>
                <span style={{ minWidth: 92, color: "var(--lx-gold)", fontWeight: 600 }}>{e.startTime || "TBC"}{e.endTime ? `–${e.endTime}` : ""}</span>
                <span><strong>{e.name}</strong>{e.venue ? <span style={{ color: "var(--lx-muted)" }}> · {e.venue}</span> : null}</span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

const RSVP_TONE: Record<string, "ok" | "bad" | "warn"> = { confirmed: "ok", declined: "bad", pending: "warn" };

function GuestsTab({ id }: { id: number }) {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const empty = { name: "", familySize: "1", familySide: "common", phone: "", city: "", dietaryPreferences: "" };
  const [form, setForm] = useState(empty);

  const guests = useQuery<Guest[]>({ queryKey: ["couple", id, "guests"], queryFn: () => apiRequest(`${base(id)}/guests`) });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["couple", id, "guests"] }); qc.invalidateQueries({ queryKey: ["couple", id, "overview"] }); };

  const add = useMutation({
    mutationFn: () => apiRequest(`${base(id)}/guests`, {
      method: "POST",
      body: { name: form.name, familySize: Number(form.familySize) || 1, familySide: form.familySide, phone: form.phone, city: form.city, dietaryPreferences: form.dietaryPreferences },
    }),
    onSuccess: () => { setForm(empty); setErr(""); refresh(); },
    onError: () => setErr("We couldn't add that guest. Please check the details."),
  });
  const patch = useMutation({
    mutationFn: ({ gid, body }: { gid: number; body: object }) => apiRequest(`${base(id)}/guests/${gid}`, { method: "PATCH", body }),
    onSuccess: refresh, onError: () => setErr("We couldn't save that change."),
  });
  const remove = useMutation({
    mutationFn: (gid: number) => apiRequest(`${base(id)}/guests/${gid}`, { method: "DELETE" }),
    onSuccess: () => { setConfirmDelete(null); refresh(); }, onError: () => setErr("We couldn't remove that guest."),
  });

  const shown = (guests.data || []).filter((g) => g.name.toLowerCase().includes(q.trim().toLowerCase()));
  const headcount = (guests.data || []).reduce((s, g) => s + (g.familySize || 1), 0);

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Card>
        <h2 className="lx-display" style={{ fontSize: 24, margin: "0 0 10px" }}>Add a guest or family</h2>
        <form onSubmit={(e) => { e.preventDefault(); if (form.name.trim()) add.mutate(); }} style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))" }}>
          <Field label="Name" htmlFor="g-name"><input id="g-name" required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Meera Kapoor" /></Field>
          <Field label="People in this invite" htmlFor="g-size"><input id="g-size" type="number" min={1} max={30} value={form.familySize} onChange={(e) => setForm({ ...form, familySize: e.target.value })} /></Field>
          <Field label="Side" htmlFor="g-side">
            <select id="g-side" value={form.familySide} onChange={(e) => setForm({ ...form, familySide: e.target.value })}>
              <option value="bride">Bride's side</option><option value="groom">Groom's side</option><option value="common">Common</option>
            </select>
          </Field>
          <Field label="WhatsApp number (optional)" htmlFor="g-phone"><input id="g-phone" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91…" /></Field>
          <Field label="City (optional)" htmlFor="g-city"><input id="g-city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
          <Field label="Dietary needs (optional)" htmlFor="g-diet"><input id="g-diet" value={form.dietaryPreferences} onChange={(e) => setForm({ ...form, dietaryPreferences: e.target.value })} placeholder="e.g. Jain" /></Field>
          <div style={{ display: "flex", alignItems: "end" }}><Btn type="submit" data-testid="add-guest" disabled={add.isPending || !form.name.trim()}>{add.isPending ? "Adding…" : "Add to guest list"}</Btn></div>
        </form>
        {err && <div style={{ marginTop: 10 }}><Notice tone="bad">{err}</Notice></div>}
      </Card>

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "end", marginBottom: 10 }}>
          <h2 className="lx-display" style={{ fontSize: 24, margin: 0 }}>Guest list <span style={{ color: "var(--lx-muted)", fontSize: 16 }}>· {guests.data?.length || 0} invites · {headcount} people</span></h2>
          <div style={{ minWidth: 200, flex: "0 1 260px" }}><input aria-label="Search guests" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        </div>
        {guests.isLoading ? <p>Loading…</p> : shown.length === 0 ? <p style={{ color: "var(--lx-muted)" }}>{q ? "No guest matches that name." : "No guests yet. Add your first above."}</p> : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {shown.map((g) => (
              <li key={g.id} data-testid="guest-row" style={{ display: "grid", gap: 8, padding: "12px 0", borderTop: "1px solid var(--lx-line)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span><strong>{g.name}</strong> <span style={{ color: "var(--lx-muted)" }}>· {g.familySize || 1} {(g.familySize || 1) > 1 ? "people" : "person"}{g.familySide ? ` · ${g.familySide}` : ""}{g.city ? ` · ${g.city}` : ""}</span></span>
                  <Pill tone={RSVP_TONE[g.rsvpStatus] || "neutral"}>{g.rsvpStatus}</Pill>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <div style={{ width: 170 }}>
                    <select aria-label={`Reply for ${g.name}`} value={g.rsvpStatus} disabled={patch.isPending} onChange={(e) => patch.mutate({ gid: g.id, body: { rsvpStatus: e.target.value } })}>
                      <option value="pending">Waiting</option><option value="confirmed">Confirmed</option><option value="declined">Declined</option>
                    </select>
                  </div>
                  <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
                    <input type="checkbox" checked={!!g.roomRequired} onChange={(e) => patch.mutate({ gid: g.id, body: { roomRequired: e.target.checked } })} /> Needs a room
                  </label>
                  <span style={{ flex: 1 }} />
                  {confirmDelete === g.id
                    ? <><Btn variant="danger" onClick={() => remove.mutate(g.id)}>Yes, remove</Btn><Btn variant="ghost" onClick={() => setConfirmDelete(null)}>Keep</Btn></>
                    : <Btn variant="ghost" aria-label={`Remove ${g.name}`} onClick={() => setConfirmDelete(g.id)}>Remove</Btn>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function PaymentsTab({ id }: { id: number }) {
  const { data, isLoading, error } = useQuery<Payment[]>({ queryKey: ["couple", id, "payments"], queryFn: () => apiRequest(`${base(id)}/payments`) });
  if (isLoading) return <p>Loading…</p>;
  if (error || !data) return <Notice tone="bad">We couldn't load your payment schedule.</Notice>;
  const total = data.reduce((s, p) => s + (p.amount || 0), 0), paid = data.reduce((s, p) => s + (p.paidAmount || 0), 0);
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))" }}>
        <Stat label="Total" value={inr(total)} /><Stat label="Paid" value={inr(paid)} /><Stat label="Outstanding" value={inr(Math.max(total - paid, 0))} />
      </div>
      <Card>
        <h2 className="lx-display" style={{ fontSize: 24, margin: "0 0 8px" }}>Payment schedule</h2>
        {data.length === 0 ? <p style={{ color: "var(--lx-muted)", margin: 0 }}>Your planner will share the payment schedule here.</p> : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {data.map((p) => {
              const due = (p.amount || 0) - (p.paidAmount || 0);
              return (
                <li key={p.id} data-testid="payment-row" style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "12px 0", borderTop: "1px solid var(--lx-line)", flexWrap: "wrap" }}>
                  <span><strong>{p.description || p.type}</strong><br /><span style={{ color: "var(--lx-muted)", fontSize: 13 }}>{p.dueDate ? `Due ${fmtDate(p.dueDate)}` : "No due date"}</span></span>
                  <span style={{ textAlign: "right" }}>{inr(p.amount)}<br /><Pill tone={due <= 0 ? "ok" : (p.paidAmount || 0) > 0 ? "warn" : "neutral"}>{due <= 0 ? "Paid" : (p.paidAmount || 0) > 0 ? `${inr(due)} left` : "Upcoming"}</Pill></span>
                </li>
              );
            })}
          </ul>
        )}
        <p style={{ fontSize: 12, color: "var(--lx-muted)", marginBottom: 0 }}>Payments are made to PSPL directly as agreed with your planner. Nothing is charged from this page.</p>
      </Card>
    </div>
  );
}
