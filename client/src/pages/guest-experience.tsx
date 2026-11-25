import { Fragment, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { apiRequest } from "@/lib/queryClient";
import { getSelectedWeddingId, setSelectedWeddingId } from "@/lib/weddingSelection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Wedding } from "@shared/schema";

type Row = {
  id: number; name: string; phone: string | null; familySide: string | null; rsvpStatus: string; familySize: number | null;
  roomRequired: boolean; stageLabel: string; hasTravel: boolean; openRequests: number;
  link: { active: boolean; lastSeenAt?: string | null; expiresAt?: string | null };
};
type Issued = { guestId: number; name: string; url: string; whatsappText: string; waLink: string | null; expiresAt: string };
type Invite = { client: { id: number; name: string; email: string }; link: string; whatsappText: string; note: string };

const coupleFlag = import.meta.env.VITE_ENABLE_COUPLE_PORTAL === "true";

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button type="button" size="sm" variant="outline" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* clipboard blocked: the text is selectable below */ }
    }}>{done ? "Copied" : label}</Button>
  );
}

type HistoryRow = { id: number; at: string; action: string; by: string; before: { rsvpStatus: string | null; familySize: number | null }; after: { rsvpStatus: string | null; familySize: number | null } };

function History({ weddingId, guestId }: { weddingId: number; guestId: number }) {
  const { data, isLoading } = useQuery<HistoryRow[]>({ queryKey: ["ge", weddingId, "history", guestId], queryFn: () => apiRequest(`/api/ge/weddings/${weddingId}/guests/${guestId}/history`) });
  if (isLoading) return <p className="text-sm text-gray-500">Loading history…</p>;
  if (!data?.length) return <p className="text-sm text-gray-500" data-testid="history-empty">No changes recorded yet.</p>;
  const fmt = (r: HistoryRow["after"]) => `${r.rsvpStatus ?? "—"}${r.familySize ? ` · ${r.familySize}` : ""}`;
  return (
    <ul className="space-y-1 text-sm" data-testid="history-list">
      {data.map((h) => (
        <li key={h.id}><span className="font-medium">{h.by}</span> · {new Date(h.at).toLocaleString("en-IN")} · {fmt(h.before)} → <strong>{fmt(h.after)}</strong></li>
      ))}
    </ul>
  );
}

const rsvpVariant = (s: string) => (s === "confirmed" ? "default" : s === "declined" ? "destructive" : "secondary");

export default function GuestExperiencePage() {
  const qc = useQueryClient();
  const [weddingId, setWeddingId] = useState(getSelectedWeddingId());
  const { data: weddings = [] } = useQuery<Wedding[]>({ queryKey: ["/api/weddings"] });
  const wedding = useMemo(() => weddings.find((w) => String(w.id) === weddingId) || weddings[0], [weddings, weddingId]);
  const id = wedding?.id;

  const guests = useQuery<Row[]>({
    queryKey: ["ge", id, "guests"],
    queryFn: () => apiRequest(`/api/ge/weddings/${id}/guests`),
    enabled: !!id,
    refetchInterval: 8000, // planner sees guest replies without reloading
  });

  const [issued, setIssued] = useState<Issued[]>([]);
  const [error, setError] = useState("");
  const link = useMutation({
    mutationFn: (guestId: number) => apiRequest<Issued>(`/api/ge/weddings/${id}/guests/${guestId}/link`, { method: "POST" }),
    onSuccess: (r) => { setIssued((p) => [r, ...p.filter((x) => x.guestId !== r.guestId)]); setError(""); qc.invalidateQueries({ queryKey: ["ge", id, "guests"] }); },
    onError: (e: Error) => setError(e.message),
  });
  const bulk = useMutation({
    mutationFn: () => apiRequest<Issued[]>(`/api/ge/weddings/${id}/links/bulk`, { method: "POST", body: { onlyMissing: true } }),
    onSuccess: (r) => { setIssued((p) => [...r, ...p.filter((x) => !r.some((n) => n.guestId === x.guestId))]); setError(""); qc.invalidateQueries({ queryKey: ["ge", id, "guests"] }); },
    onError: (e: Error) => setError(e.message),
  });
  const revoke = useMutation({
    mutationFn: (guestId: number) => apiRequest(`/api/ge/weddings/${id}/guests/${guestId}/link`, { method: "DELETE" }),
    onSuccess: (_r, guestId) => { setIssued((p) => p.filter((x) => x.guestId !== guestId)); qc.invalidateQueries({ queryKey: ["ge", id, "guests"] }); },
  });

  const [openHistory, setOpenHistory] = useState<number | null>(null);
  const override = useMutation({
    mutationFn: ({ guestId, rsvpStatus }: { guestId: number; rsvpStatus: string }) => apiRequest(`/api/guests/${guestId}`, { method: "PATCH", body: { rsvpStatus } }),
    onSuccess: (_r, v) => { qc.invalidateQueries({ queryKey: ["ge", id, "guests"] }); qc.invalidateQueries({ queryKey: ["ge", id, "history", v.guestId] }); },
    onError: () => setError("Could not change that reply."),
  });

  // Couple invite
  const [couple, setCouple] = useState({ name: "", email: "" });
  const [invite, setInvite] = useState<Invite | null>(null);
  const [inviteError, setInviteError] = useState("");
  const doInvite = useMutation({
    mutationFn: () => apiRequest<Invite>(`/api/couple-invites/${id}`, { method: "POST", body: couple }),
    onSuccess: (r) => { setInvite(r); setInviteError(""); qc.invalidateQueries({ queryKey: ["/api/weddings"] }); },
    onError: (e: Error) => setInviteError(/409/.test(e.message) ? "That email can't be used for this wedding (it belongs to staff, or the wedding already has a different couple login)." : /503/.test(e.message) ? "PUBLIC_BASE_URL is not configured on the server." : "Could not create the invitation. Check the details and try again."),
  });

  // Announcement
  const [ann, setAnn] = useState({ title: "", body: "" });
  const [annMsg, setAnnMsg] = useState("");
  const announce = useMutation({
    mutationFn: () => apiRequest(`/api/ge/weddings/${id}/announcements`, { method: "POST", body: { ...ann, audience: "all", publish: true } }),
    onSuccess: () => { setAnn({ title: "", body: "" }); setAnnMsg("Published to every guest with a link."); },
    onError: () => setAnnMsg("Could not publish. Both a title and a message are required."),
  });

  const rows = guests.data || [];
  const count = (s: string) => rows.filter((r) => r.rsvpStatus === s).length;
  const people = rows.filter((r) => r.rsvpStatus === "confirmed").reduce((s, r) => s + (r.familySize || 1), 0);
  const missing = rows.filter((r) => !r.link.active).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Guest Experience</h1>
              <p className="mt-1 text-gray-600">Invite the couple, send each guest their personal link, and watch replies arrive.</p>
            </div>
            <div className="w-80">
              <Label htmlFor="ge-wedding">Wedding</Label>
              <select id="ge-wedding" className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm" value={String(id ?? "")} onChange={(e) => { setWeddingId(e.target.value); setSelectedWeddingId(e.target.value); setIssued([]); setInvite(null); }}>
                {weddings.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
              </select>
            </div>
          </div>

          {!wedding && <Card><CardContent className="p-6 text-gray-600">Create a wedding in the Workspace first.</CardContent></Card>}

          {wedding && coupleFlag && (
            <Card data-testid="couple-access">
              <CardHeader>
                <CardTitle>Couple access</CardTitle>
                <CardDescription>
                  {wedding.clientId ? "A couple login is linked to this wedding. Create a new sign-in link any time (each link works once)." : "Give the couple a private login. Nothing is emailed: you send the link yourself over WhatsApp."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div><Label htmlFor="c-name">Couple's name</Label><Input id="c-name" value={couple.name} onChange={(e) => setCouple({ ...couple, name: e.target.value })} placeholder="e.g. Aditi Rao" /></div>
                  <div><Label htmlFor="c-email">Email they will sign in with</Label><Input id="c-email" type="email" value={couple.email} onChange={(e) => setCouple({ ...couple, email: e.target.value })} /></div>
                  <div className="flex items-end"><Button data-testid="invite-couple" disabled={!couple.name.trim() || !couple.email.trim() || doInvite.isPending} onClick={() => doInvite.mutate()}>{doInvite.isPending ? "Creating…" : "Create sign-in link"}</Button></div>
                </div>
                {inviteError && <p role="alert" className="text-sm text-red-600">{inviteError}</p>}
                {invite && (
                  <div data-testid="invite-result" className="space-y-2 rounded-md border bg-amber-50 p-3 text-sm">
                    <p className="font-medium">Send this to {invite.client.name} on WhatsApp. {invite.note}</p>
                    <Textarea readOnly rows={3} value={invite.whatsappText} data-testid="invite-text" onFocus={(e) => e.currentTarget.select()} />
                    <div className="flex gap-2"><CopyButton text={invite.whatsappText} label="Copy message" /><CopyButton text={invite.link} label="Copy link only" /></div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {wedding && (
            <>
              <div className="grid gap-4 sm:grid-cols-4" data-testid="rsvp-summary">
                {[["Invited", rows.length], ["Confirmed", count("confirmed")], ["Declined", count("declined")], ["Waiting", count("pending")]].map(([label, value]) => (
                  <Card key={String(label)}><CardContent className="p-4"><div className="text-sm text-gray-500">{label}</div><div className="text-3xl font-semibold" data-testid={`sum-${String(label).toLowerCase()}`}>{value}</div></CardContent></Card>
                ))}
              </div>
              <p className="text-sm text-gray-500">{people} people confirmed. This list refreshes by itself every few seconds.</p>

              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                  <div><CardTitle>Guests and invitation links</CardTitle><CardDescription>Each link is personal to one guest. A new link replaces the old one.</CardDescription></div>
                  <Button data-testid="bulk-links" variant="outline" disabled={missing === 0 || bulk.isPending} onClick={() => bulk.mutate()}>{bulk.isPending ? "Creating…" : `Create links for ${missing} guest${missing === 1 ? "" : "s"} without one`}</Button>
                </CardHeader>
                <CardContent>
                  {error && <p role="alert" className="mb-3 text-sm text-red-600">{error}</p>}
                  {guests.isLoading ? <p>Loading…</p> : rows.length === 0 ? <p className="text-gray-500">No guests yet. Add guests in the Workspace, or ask the couple to add theirs.</p> : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b text-gray-500"><tr><th className="py-2 pr-3">Guest</th><th className="pr-3">Reply (planner can override)</th><th className="pr-3">People</th><th className="pr-3">Stage</th><th className="pr-3">Link</th><th /></tr></thead>
                        <tbody>
                          {rows.map((g) => (
                            <Fragment key={g.id}>
                            <tr className="border-b last:border-0" data-testid="ge-guest-row">
                              <td className="py-2 pr-3 font-medium">{g.name}{g.openRequests > 0 && <Badge className="ml-2" variant="secondary">{g.openRequests} request</Badge>}</td>
                              <td className="pr-3">
                                <Badge variant={rsvpVariant(g.rsvpStatus) as any} data-testid="ge-rsvp">{g.rsvpStatus}</Badge>
                                <select aria-label={`Override reply for ${g.name}`} className="ml-2 rounded border bg-white px-1 py-0.5 text-xs" value={g.rsvpStatus} disabled={override.isPending} onChange={(e) => override.mutate({ guestId: g.id, rsvpStatus: e.target.value })}>
                                  <option value="pending">pending</option><option value="confirmed">confirmed</option><option value="declined">declined</option>
                                </select>
                              </td>
                              <td className="pr-3">{g.familySize || 1}</td>
                              <td className="pr-3 text-gray-600">{g.stageLabel}</td>
                              <td className="pr-3 text-gray-600">{g.link.active ? (g.link.lastSeenAt ? "Opened" : "Sent, not opened") : "None"}</td>
                              <td className="space-x-2 py-2 text-right">
                                <Button size="sm" variant="ghost" data-testid="show-history" onClick={() => setOpenHistory(openHistory === g.id ? null : g.id)}>History</Button>
                                <Button size="sm" variant="outline" disabled={link.isPending} onClick={() => link.mutate(g.id)} data-testid="make-link">{g.link.active ? "New link" : "Create link"}</Button>
                                {g.link.active && <Button size="sm" variant="ghost" onClick={() => revoke.mutate(g.id)}>Revoke</Button>}
                              </td>
                            </tr>
                            {openHistory === g.id && id && <tr><td colSpan={6} className="bg-gray-50 px-3 py-2"><History weddingId={id} guestId={g.id} /></td></tr>}
                            </Fragment>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>

              {issued.length > 0 && (
                <Card data-testid="issued-links">
                  <CardHeader><CardTitle>Links ready to send</CardTitle><CardDescription>Shown once. Send each to its guest yourself; the system sends nothing.</CardDescription></CardHeader>
                  <CardContent className="space-y-3">
                    {issued.map((l) => (
                      <div key={l.guestId} className="rounded-md border p-3 text-sm" data-testid="issued-link">
                        <div className="mb-1 font-medium">{l.name}</div>
                        <code className="block break-all text-xs" data-testid="issued-url">{l.url}</code>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <CopyButton text={l.whatsappText} label="Copy message" />
                          {l.waLink && <a className="inline-flex items-center rounded-md border px-3 text-sm" href={l.waLink} target="_blank" rel="noopener noreferrer">Open in WhatsApp</a>}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader><CardTitle>Announcement to all guests</CardTitle><CardDescription>Appears under Updates in each guest's app.</CardDescription></CardHeader>
                <CardContent className="space-y-3">
                  <Input aria-label="Announcement title" placeholder="Title" value={ann.title} onChange={(e) => setAnn({ ...ann, title: e.target.value })} />
                  <Textarea aria-label="Announcement message" placeholder="Message" value={ann.body} onChange={(e) => setAnn({ ...ann, body: e.target.value })} />
                  <div className="flex items-center gap-3"><Button disabled={announce.isPending || ann.title.trim().length < 2 || ann.body.trim().length < 2} onClick={() => announce.mutate()}>Publish</Button>{annMsg && <span className="text-sm text-gray-600">{annMsg}</span>}</div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
