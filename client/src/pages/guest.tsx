import { useCallback, useEffect, useMemo, useState } from "react";
import { useRoute } from "wouter";
import { Btn, Card, Field, Notice, Pill, Shell, daysUntil, fmtDate } from "@/luxe/ui";

type Ev = { id: number; name: string; day: number; date: string; startTime: string; endTime: string | null; venue: string | null; dressCode: string | null; description: string | null; mapUrl: string | null; attending: boolean };
type Travel = { id: number; direction: "arrival" | "departure"; mode: string; carrierNumber: string | null; scheduledAt: string; travellers: number; needsTransfer: boolean; status: string; vehicle: string | null; driverName: string | null; driverPhone: string | null; notes: string | null };
type Boot = {
  wedding: { id: number; title: string; brideName: string; groomName: string; startDate: string; endDate: string; venue: string };
  guest: { id: number; name: string; rsvpStatus: string; familySize: number; dietaryPreferences: string | null; roomRequired: boolean; roomAllocated: string | null };
  events: Ev[]; travel: Travel[]; stage: number; stageLabel: string; unreadAnnouncements: number; openRequests: number;
};
type Announcement = { id: number; title: string; body: string; pinned: boolean; publishedAt: string; read: boolean };
type Tab = "home" | "journey" | "reply" | "updates" | "ask";

class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

function useGuestApi(token: string) {
  return useCallback(async <T,>(path: string, init?: { method?: string; body?: unknown }): Promise<T> => {
    const res = await fetch(`/api/g/${encodeURIComponent(token)}${path}`, {
      method: init?.method || "GET",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      body: init?.body ? JSON.stringify(init.body) : undefined,
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    if (res.status === 204) return undefined as T;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(res.status, data?.error || data?.message || "Something went wrong");
    return data as T;
  }, [token]);
}

export default function GuestApp() {
  const [, params] = useRoute("/g/:token");
  const token = params?.token || "";
  const api = useGuestApi(token);
  const [boot, setBoot] = useState<Boot | null>(null);
  const [state, setState] = useState<"loading" | "invalid" | "error" | "ok">("loading");
  const [tab, setTab] = useState<Tab>("home");

  const load = useCallback(async () => {
    try { setBoot(await api<Boot>("/")); setState("ok"); }
    catch (e) { setState(e instanceof ApiError && e.status === 404 ? "invalid" : "error"); }
  }, [api]);

  useEffect(() => { load(); }, [load]);

  // Keep the personal link out of Referer headers and add the per-guest web-app manifest.
  useEffect(() => {
    const meta = document.createElement("meta"); meta.name = "referrer"; meta.content = "no-referrer"; document.head.appendChild(meta);
    const link = document.createElement("link"); link.rel = "manifest"; link.href = `/api/g/${encodeURIComponent(token)}/manifest`; document.head.appendChild(link);
    const prev = document.title; document.title = "Your wedding companion";
    return () => { meta.remove(); link.remove(); document.title = prev; };
  }, [token]);

  if (state === "loading") return <Shell><Wrap><p style={{ textAlign: "center", color: "var(--lx-muted)", marginTop: 80 }}>Opening your invitation…</p></Wrap></Shell>;
  if (state === "invalid") {
    return <Shell><Wrap><Card className="" data-testid="guest-invalid"><h1 className="lx-display" style={{ fontSize: 28, marginTop: 0 }}>This link isn't working</h1><p style={{ color: "var(--lx-muted)", lineHeight: 1.55 }}>It may have expired or been replaced. Please ask the wedding coordinator to send your personal link again.</p></Card></Wrap></Shell>;
  }
  if (state === "error" || !boot) {
    return <Shell><Wrap><Notice tone="bad">We couldn't open this just now. Please check your connection and try again.</Notice><div style={{ marginTop: 12 }}><Btn onClick={load}>Try again</Btn></div></Wrap></Shell>;
  }

  const tabs: Array<[Tab, string]> = [["home", "Home"], ["journey", "Journey"], ["reply", "Your reply"], ["updates", "Updates"], ["ask", "Ask"]];
  return (
    <Shell>
      <Wrap>
        <header style={{ textAlign: "center", padding: "28px 8px 10px" }}>
          <div className="lx-italic" style={{ color: "var(--lx-gold)", fontSize: 18 }}>You are invited</div>
          <h1 data-testid="guest-title" className="lx-display" style={{ fontSize: "clamp(34px,10vw,46px)", lineHeight: 1.05, margin: "4px 0 6px" }}>{boot.wedding.brideName} &amp; {boot.wedding.groomName}</h1>
          <p style={{ margin: 0, color: "var(--lx-muted)" }}>{fmtDate(boot.wedding.startDate)} · {boot.wedding.venue}</p>
          <hr className="lx-rule" />
        </header>
        <main style={{ paddingBottom: 96 }}>
          {tab === "home" && <Home boot={boot} go={setTab} />}
          {tab === "journey" && <Journey boot={boot} />}
          {tab === "reply" && <Reply boot={boot} api={api} refresh={load} />}
          {tab === "updates" && <Updates api={api} refresh={load} />}
          {tab === "ask" && <Ask api={api} />}
        </main>
      </Wrap>
      <div role="navigation" aria-label="Sections" style={{ position: "fixed", left: 0, right: 0, bottom: 0, background: "#fff", borderTop: "1px solid var(--lx-line)", paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div style={{ maxWidth: 520, margin: "0 auto", display: "grid", gridTemplateColumns: `repeat(${tabs.length},1fr)` }}>
          {tabs.map(([key, label]) => (
            <button key={key} data-testid={`gtab-${key}`} aria-current={tab === key ? "page" : undefined} onClick={() => setTab(key)}
              style={{ minHeight: 56, border: 0, background: "transparent", cursor: "pointer", fontSize: 12, fontWeight: 600, color: tab === key ? "var(--lx-wine)" : "var(--lx-muted)", borderTop: `3px solid ${tab === key ? "var(--lx-wine)" : "transparent"}` }}>
              {label}{key === "updates" && boot.unreadAnnouncements > 0 ? ` (${boot.unreadAnnouncements})` : ""}
            </button>
          ))}
        </div>
      </div>
    </Shell>
  );
}

function Wrap({ children }: { children: React.ReactNode }) {
  return <div style={{ maxWidth: 520, margin: "0 auto", padding: "0 16px" }}>{children}</div>;
}

function Home({ boot, go }: { boot: Boot; go: (t: Tab) => void }) {
  const first = boot.guest.name.split(" ")[0];
  const left = daysUntil(boot.wedding.startDate);
  const next = useMemo(() => [...boot.events].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))[0], [boot.events]);
  const replied = boot.guest.rsvpStatus !== "pending";
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Card>
        <h2 className="lx-display" style={{ fontSize: 28, margin: "0 0 6px" }}>Namaste, {first}</h2>
        {left !== null && left >= 0 && <p style={{ margin: "0 0 10px", color: "var(--lx-muted)" }}>{left === 0 ? "The celebration begins today." : `${left} days until we celebrate together.`}</p>}
        {replied ? (
          <div data-testid="home-reply-status" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <Pill tone={boot.guest.rsvpStatus === "confirmed" ? "ok" : "bad"}>{boot.guest.rsvpStatus === "confirmed" ? `Attending · ${boot.guest.familySize} ${boot.guest.familySize > 1 ? "people" : "person"}` : "Unable to attend"}</Pill>
            <Btn variant="ghost" onClick={() => go("reply")}>Change reply</Btn>
          </div>
        ) : (
          <><p style={{ lineHeight: 1.5 }}>Will you be joining us? It takes a minute.</p><Btn data-testid="home-reply-cta" onClick={() => go("reply")}>Reply to the invitation</Btn></>
        )}
      </Card>
      {next && (
        <Card>
          <div className="lx-label">Coming up first</div>
          <h3 className="lx-display" style={{ fontSize: 24, margin: "0 0 4px" }}>{next.name}</h3>
          <p style={{ margin: 0, color: "var(--lx-muted)" }}>{fmtDate(next.date, { weekday: "long", day: "numeric", month: "long" })} · {next.startTime}{next.venue ? ` · ${next.venue}` : ""}</p>
          {next.dressCode && <p style={{ margin: "6px 0 0" }}>Dress code: {next.dressCode}</p>}
        </Card>
      )}
      {boot.guest.roomAllocated && <Card><div className="lx-label">Your room</div><strong>{boot.guest.roomAllocated}</strong></Card>}
    </div>
  );
}

function Journey({ boot }: { boot: Boot }) {
  const days = useMemo(() => {
    const m = new Map<number, Ev[]>();
    for (const e of boot.events) m.set(e.day, [...(m.get(e.day) || []), e]);
    return Array.from(m.entries()).sort((a, b) => a[0] - b[0]).map(([d, list]) => [d, list.sort((a, b) => a.startTime.localeCompare(b.startTime))] as const);
  }, [boot.events]);
  const safeMap = (u: string | null) => (u && /^https:\/\//i.test(u) ? u : null);
  return (
    <div style={{ display: "grid", gap: 14 }}>
      {days.length === 0 && <Card><p style={{ margin: 0, color: "var(--lx-muted)" }}>The schedule will appear here soon.</p></Card>}
      {days.map(([day, list]) => (
        <Card key={day}>
          <h2 className="lx-display" style={{ fontSize: 24, margin: "0 0 8px" }}>Day {day} <span style={{ color: "var(--lx-muted)", fontSize: 16 }}>· {fmtDate(list[0].date, { weekday: "long", day: "numeric", month: "short" })}</span></h2>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 14 }}>
            {list.map((e) => (
              <li key={e.id} data-testid="guest-event">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <strong>{e.name}</strong>
                  {boot.guest.rsvpStatus === "confirmed" && <Pill tone={e.attending ? "ok" : "neutral"}>{e.attending ? "You're invited" : "Not on your list"}</Pill>}
                </div>
                <div style={{ color: "var(--lx-gold)", fontWeight: 600 }}>{e.startTime}{e.endTime ? `–${e.endTime}` : ""}</div>
                {e.venue && <div style={{ color: "var(--lx-muted)" }}>{e.venue}</div>}
                {e.dressCode && <div>Dress code: {e.dressCode}</div>}
                {e.description && <div style={{ color: "var(--lx-muted)", marginTop: 2 }}>{e.description}</div>}
                {safeMap(e.mapUrl) && <a href={safeMap(e.mapUrl)!} target="_blank" rel="noopener noreferrer" style={{ color: "var(--lx-wine)", fontWeight: 600 }}>Open map</a>}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

function Reply({ boot, api, refresh }: { boot: Boot; api: ReturnType<typeof useGuestApi>; refresh: () => Promise<void> }) {
  const g = boot.guest;
  const [editing, setEditing] = useState(g.rsvpStatus === "pending");
  const [choice, setChoice] = useState<"confirmed" | "declined" | null>(g.rsvpStatus === "pending" ? null : (g.rsvpStatus as "confirmed" | "declined"));
  const [size, setSize] = useState(String(g.familySize || 1));
  const [picked, setPicked] = useState<number[]>(() => boot.events.filter((e) => e.attending).map((e) => e.id).concat(boot.events.every((e) => !e.attending) ? boot.events.map((e) => e.id) : []));
  const [diet, setDiet] = useState(g.dietaryPreferences || "");
  const [room, setRoom] = useState(g.roomRequired);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<null | "confirmed" | "declined">(null);

  const submit = async () => {
    if (!choice) return;
    setBusy(true); setErr("");
    try {
      await api("/rsvp", { method: "POST", body: choice === "declined" ? { status: "declined" } : { status: "confirmed", familySize: Math.max(1, Math.min(20, Number(size) || 1)), eventIds: picked, dietaryPreferences: diet.trim() || undefined, roomRequired: room } });
      setDone(choice); setEditing(false); await refresh();
    } catch (e) { setErr((e as Error).message || "We couldn't save your reply."); }
    finally { setBusy(false); }
  };

  if (done) {
    return (
      <Card data-testid="rsvp-done">
        <h2 className="lx-display" style={{ fontSize: 28, marginTop: 0 }}>{done === "confirmed" ? "We can't wait to celebrate with you" : "Thank you for letting us know"}</h2>
        <p style={{ color: "var(--lx-muted)", lineHeight: 1.55 }}>{done === "confirmed" ? "Your reply has reached the couple's planning team." : "You will be missed. Your reply has reached the couple's planning team."}</p>
        <Btn variant="ghost" onClick={() => { setDone(null); setEditing(true); }}>Change my reply</Btn>
      </Card>
    );
  }
  if (!editing) {
    return (
      <Card>
        <h2 className="lx-display" style={{ fontSize: 26, marginTop: 0 }}>Your reply</h2>
        <p data-testid="rsvp-current">{g.rsvpStatus === "confirmed" ? `You're attending with ${g.familySize} ${g.familySize > 1 ? "people" : "person"}.` : "You've told us you can't attend."}</p>
        <Btn variant="ghost" onClick={() => setEditing(true)}>Change my reply</Btn>
      </Card>
    );
  }
  return (
    <Card>
      <h2 className="lx-display" style={{ fontSize: 26, marginTop: 0 }}>Will you join us?</h2>
      <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}>
        <Btn data-testid="rsvp-yes" variant={choice === "confirmed" ? undefined : "ghost"} aria-pressed={choice === "confirmed"} onClick={() => setChoice("confirmed")}>Joyfully accept</Btn>
        <Btn data-testid="rsvp-no" variant={choice === "declined" ? undefined : "ghost"} aria-pressed={choice === "declined"} onClick={() => setChoice("declined")}>Regretfully decline</Btn>
      </div>
      {choice === "confirmed" && (
        <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
          <Field label="How many people are attending, including you?" htmlFor="r-size"><input id="r-size" data-testid="rsvp-size" type="number" min={1} max={20} value={size} onChange={(e) => setSize(e.target.value)} /></Field>
          {boot.events.length > 0 && (
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="lx-label">Which celebrations will you attend?</legend>
              {boot.events.map((e) => (
                <label key={e.id} style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}>
                  <input type="checkbox" checked={picked.includes(e.id)} onChange={(ev) => setPicked(ev.target.checked ? [...picked, e.id] : picked.filter((x) => x !== e.id))} />
                  <span>{e.name} <span style={{ color: "var(--lx-muted)" }}>· Day {e.day}</span></span>
                </label>
              ))}
            </fieldset>
          )}
          <Field label="Any dietary needs?" htmlFor="r-diet"><input id="r-diet" maxLength={300} value={diet} onChange={(e) => setDiet(e.target.value)} placeholder="e.g. Jain, vegetarian, nut allergy" /></Field>
          <label style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}><input type="checkbox" checked={room} onChange={(e) => setRoom(e.target.checked)} /> I'd like the team to arrange a room for me</label>
        </div>
      )}
      {err && <div style={{ marginTop: 12 }}><Notice tone="bad">{err}</Notice></div>}
      <div style={{ marginTop: 16 }}><Btn data-testid="rsvp-submit" disabled={!choice || busy || (choice === "confirmed" && picked.length === 0 && boot.events.length > 0)} onClick={submit}>{busy ? "Sending…" : "Send my reply"}</Btn></div>
      {boot.guest.rsvpStatus === "confirmed" && <TravelForm boot={boot} api={api} refresh={refresh} />}
    </Card>
  );
}

function TravelForm({ boot, api, refresh }: { boot: Boot; api: ReturnType<typeof useGuestApi>; refresh: () => Promise<void> }) {
  const arrival = boot.travel.find((t) => t.direction === "arrival");
  const [f, setF] = useState({ mode: arrival?.mode || "flight", carrierNumber: arrival?.carrierNumber || "", scheduledAt: arrival?.scheduledAt?.slice(0, 16) || "", travellers: String(arrival?.travellers || boot.guest.familySize || 1), needsTransfer: arrival?.needsTransfer ?? true, notes: arrival?.notes || "" });
  const [msg, setMsg] = useState("");
  const save = async () => {
    setMsg("");
    try {
      await api("/travel/arrival", { method: "PUT", body: { mode: f.mode, carrierNumber: f.carrierNumber || undefined, scheduledAt: f.scheduledAt, travellers: Number(f.travellers) || 1, needsTransfer: f.needsTransfer, notes: f.notes || undefined } });
      setMsg("Saved. The team will arrange your pickup."); await refresh();
    } catch (e) { setMsg((e as Error).message); }
  };
  return (
    <div style={{ marginTop: 22, borderTop: "1px solid var(--lx-line)", paddingTop: 16, display: "grid", gap: 12 }}>
      <h3 className="lx-display" style={{ fontSize: 22, margin: 0 }}>How are you arriving?</h3>
      <Field label="Mode" htmlFor="t-mode"><select id="t-mode" value={f.mode} onChange={(e) => setF({ ...f, mode: e.target.value })}><option value="flight">Flight</option><option value="train">Train</option><option value="road">Road</option></select></Field>
      <Field label="Flight / train number" htmlFor="t-no"><input id="t-no" value={f.carrierNumber} onChange={(e) => setF({ ...f, carrierNumber: e.target.value })} /></Field>
      <Field label="Arrival date and time" htmlFor="t-at"><input id="t-at" type="datetime-local" value={f.scheduledAt} onChange={(e) => setF({ ...f, scheduledAt: e.target.value })} /></Field>
      <Field label="Travellers" htmlFor="t-n"><input id="t-n" type="number" min={1} max={20} value={f.travellers} onChange={(e) => setF({ ...f, travellers: e.target.value })} /></Field>
      <label style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}><input type="checkbox" checked={f.needsTransfer} onChange={(e) => setF({ ...f, needsTransfer: e.target.checked })} /> I need a pickup</label>
      <div><Btn variant="ghost" disabled={!f.scheduledAt} onClick={save}>Save travel details</Btn></div>
      {msg && <Notice>{msg}</Notice>}
    </div>
  );
}

function Updates({ api, refresh }: { api: ReturnType<typeof useGuestApi>; refresh: () => Promise<void> }) {
  const [list, setList] = useState<Announcement[] | null>(null);
  useEffect(() => {
    api<Announcement[]>("/announcements").then(async (rows) => {
      setList(rows);
      const unread = rows.filter((r) => !r.read);
      if (unread.length) { await Promise.all(unread.map((r) => api(`/announcements/${r.id}/read`, { method: "POST" }).catch(() => undefined))); refresh(); }
    }).catch(() => setList([]));
  }, [api, refresh]);
  if (!list) return <p>Loading…</p>;
  if (!list.length) return <Card><p style={{ margin: 0, color: "var(--lx-muted)" }}>No updates yet. Important news from the family will appear here.</p></Card>;
  return <div style={{ display: "grid", gap: 12 }}>{list.map((a) => <Card key={a.id} data-testid="announcement"><div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><strong>{a.title}</strong>{a.pinned && <Pill>Pinned</Pill>}</div><p style={{ margin: "6px 0 0", lineHeight: 1.5 }}>{a.body}</p></Card>)}</div>;
}

function Ask({ api }: { api: ReturnType<typeof useGuestApi> }) {
  const [q, setQ] = useState("");
  const [turns, setTurns] = useState<Array<{ q: string; a: string; handoff?: boolean }>>([]);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const ask = async () => {
    const question = q.trim(); if (question.length < 2) return;
    setBusy(true);
    try {
      const r = await api<{ answer: string; handoff?: boolean }>("/concierge", { method: "POST", body: { question } });
      setTurns((t) => [{ q: question, a: r.answer, handoff: r.handoff }, ...t]); setQ("");
    } catch (e) { setTurns((t) => [{ q: question, a: (e as Error).message }, ...t]); }
    finally { setBusy(false); }
  };
  const tellTeam = async (text: string) => {
    try { await api("/requests", { method: "POST", body: { category: "other", body: text } }); setSent("Sent to the wedding team."); } catch (e) { setSent((e as Error).message); }
  };
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Card>
        <h2 className="lx-display" style={{ fontSize: 24, marginTop: 0 }}>Ask your concierge</h2>
        <p style={{ color: "var(--lx-muted)", marginTop: 0 }}>Timings, venues, dress code, your pickup. Anything else goes to the wedding team.</p>
        <form onSubmit={(e) => { e.preventDefault(); ask(); }} style={{ display: "grid", gap: 10 }}>
          <input aria-label="Your question" data-testid="ask-input" maxLength={300} value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. What time is the sangeet?" />
          <Btn type="submit" data-testid="ask-submit" disabled={busy || q.trim().length < 2}>{busy ? "Thinking…" : "Ask"}</Btn>
        </form>
      </Card>
      {sent && <Notice tone="ok">{sent}</Notice>}
      {turns.map((t, i) => (
        <Card key={i} data-testid="ask-answer"><div className="lx-label">{t.q}</div><p style={{ margin: 0, lineHeight: 1.55 }}>{t.a}</p>{t.handoff && <div style={{ marginTop: 10 }}><Btn variant="ghost" onClick={() => tellTeam(t.q)}>Send this to the team</Btn></div>}</Card>
      ))}
    </div>
  );
}
