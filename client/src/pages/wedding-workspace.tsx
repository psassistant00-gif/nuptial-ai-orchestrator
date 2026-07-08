import { useEffect, useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, Archive, Calendar, CheckSquare, Handshake, Plus, Users, ClipboardCheck, Brain, Download } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import { apiRequest } from "@/lib/queryClient";
import { getSelectedWeddingId, setSelectedWeddingId as persistSelectedWeddingId } from "@/lib/weddingSelection";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ActivityLog, Event, Guest, Task, Vendor, Wedding } from "@shared/schema";

function AiNotesTab({ weddingId }: { weddingId: number | null }) {
  const [rawNote, setRawNote] = useState("");
  const [parsed, setParsed] = useState<any>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const { data: aiNotes = [], refetch } = useQuery<any[]>({
    queryKey: ["/api/ai/notes", weddingId],
    queryFn: () => fetch(`/api/ai/notes${weddingId ? `?weddingId=${weddingId}` : ""}`).then(r => r.json()),
    enabled: true,
  });

  const handleParse = async () => {
    if (!rawNote.trim()) return;
    setIsParsing(true);
    try {
      const res = await fetch("/api/ai/parse-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawInput: rawNote }),
      });
      setParsed(await res.json());
    } catch {
      toast({ title: "Parse failed", variant: "destructive" });
    } finally {
      setIsParsing(false);
    }
  };

  const handleSave = async () => {
    if (!rawNote.trim()) return;
    setIsSaving(true);
    try {
      await fetch("/api/ai/save-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawInput: rawNote,
          parsedOutput: parsed,
          linkedWeddingId: weddingId,
          actionItems: parsed?.actionItems ?? null,
          followUpDate: parsed?.followUpDate ?? null,
        }),
      });
      toast({ title: "Note saved" });
      setRawNote("");
      setParsed(null);
      refetch();
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Brain className="h-5 w-5" />Add Operational Note</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="Type your operational note... e.g. 'Called Arjun Mehta today. Budget around 25L. Interested in Udaipur. Follow up next Monday.'"
            value={rawNote}
            onChange={e => setRawNote(e.target.value)}
            rows={4}
          />
          <div className="flex gap-2">
            <Button onClick={handleParse} disabled={isParsing || !rawNote.trim()} variant="outline">
              {isParsing ? "Parsing..." : "Parse Note"}
            </Button>
            <Button onClick={handleSave} disabled={isSaving || !rawNote.trim()}>
              {isSaving ? "Saving..." : "Save Note"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {parsed && (
        <Card>
          <CardHeader><CardTitle>Parsed Result</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {parsed.detectedNames?.length > 0 && <div><span className="font-medium">Names:</span> {parsed.detectedNames.join(", ")}</div>}
            {parsed.budgetMentions?.length > 0 && <div><span className="font-medium">Budget:</span> {parsed.budgetMentions.map((b: any) => `${b.lakhs}L`).join(", ")}</div>}
            {parsed.followUpDate && <div><span className="font-medium">Follow-up:</span> {parsed.followUpDate}</div>}
            {parsed.actionItems?.length > 0 && <div><span className="font-medium">Actions:</span><ul className="list-disc ml-4">{parsed.actionItems.map((a: string, i: number) => <li key={i}>{a}</li>)}</ul></div>}
            {parsed.riskFlags?.length > 0 && <div className="text-red-600"><span className="font-medium">Risks:</span> {parsed.riskFlags.join("; ")}</div>}
            {parsed.eventMentions?.length > 0 && <div><span className="font-medium">Events:</span> {parsed.eventMentions.join(", ")}</div>}
            <div className="pt-1 border-t"><span className="font-medium">Suggested:</span> {parsed.suggestedNextAction}</div>
          </CardContent>
        </Card>
      )}

      {aiNotes.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Saved Notes</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {aiNotes.map((note: any) => (
              <div key={note.id} className="rounded-md border p-3 text-sm">
                <div className="text-gray-700">{note.rawInput}</div>
                <div className="text-xs text-gray-400 mt-1">{new Date(note.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface GuestEventRecord {
  id: number;
  guestId: number;
  eventId: number;
  attending: boolean;
}

function formatWeddingLabel(wedding: Pick<Wedding, "title" | "brideName" | "groomName">) {
  return wedding.title || `${wedding.brideName} & ${wedding.groomName}`;
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-dashed p-6 text-center text-sm text-gray-500">{children}</div>;
}

function splitCoupleName(coupleName: string) {
  const [first, ...rest] = coupleName.split(/\s+(?:&|and)\s+/i).map((part) => part.trim()).filter(Boolean);
  if (!first) return { brideName: coupleName.trim(), groomName: coupleName.trim() };
  if (rest.length === 0) return { brideName: first, groomName: first };
  return { brideName: first, groomName: rest.join(" & ") };
}

function CreateWeddingForm({ onCreated }: { onCreated: (wedding: Wedding) => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    coupleName: "",
    eventDate: "",
    venue: "",
    status: "planning",
  });

  const createWedding = useMutation({
    mutationFn: async () => {
      const couple = splitCoupleName(form.coupleName);
      return apiRequest<Wedding>("/api/weddings", {
        method: "POST",
        body: {
          title: form.title,
          ...couple,
          startDate: form.eventDate,
          endDate: form.eventDate,
          venue: form.venue,
          status: form.status,
        },
      });
    },
    onSuccess: (wedding) => {
      setOpen(false);
      setForm({ title: "", coupleName: "", eventDate: "", venue: "", status: "planning" });
      onCreated(wedding);
    },
  });

  const disabled = !form.title || !form.coupleName || !form.eventDate || !form.venue || createWedding.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="mr-2 h-4 w-4" />Create Wedding</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Wedding</DialogTitle>
          <DialogDescription>Add the wedding record needed for the internal workspace.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="wedding-title">Wedding name</Label>
            <Input id="wedding-title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="couple-name">Couple/client name</Label>
            <Input id="couple-name" placeholder="Bride & Groom" value={form.coupleName} onChange={(event) => setForm({ ...form, coupleName: event.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="event-date">Event date</Label>
            <Input id="event-date" type="date" value={form.eventDate} onChange={(event) => setForm({ ...form, eventDate: event.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="venue">Venue/location</Label>
            <Input id="venue" value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={form.status} onValueChange={(status) => setForm({ ...form, status })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="planning">Planning</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {createWedding.error && <div className="text-sm text-red-600">{createWedding.error.message}</div>}
          <Button className="w-full" disabled={disabled} onClick={() => createWedding.mutate()}>
            {createWedding.isPending ? "Creating..." : "Create and Open Workspace"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function WeddingWorkspace() {
  const [, params] = useRoute("/weddings/:id/workspace");
  const [selectedWeddingId, setSelectedWeddingId] = useState(() => params?.id || getSelectedWeddingId());
  const [clientOpen, setClientOpen] = useState(false);
  const [clientForm, setClientForm] = useState({ name: "", email: "" });
  const queryClient = useQueryClient();

  const { data: weddings = [], isLoading: weddingsLoading, error: weddingsError } = useQuery<Wedding[]>({
    queryKey: ["/api/weddings"],
  });

  useEffect(() => {
    if (params?.id && params.id !== selectedWeddingId) setSelectedWeddingId(params.id);
  }, [params?.id, selectedWeddingId]);

  useEffect(() => {
    if (!selectedWeddingId && weddings.length > 0) setSelectedWeddingId(String(weddings[0].id));
  }, [selectedWeddingId, weddings]);

  useEffect(() => {
    if (selectedWeddingId) persistSelectedWeddingId(selectedWeddingId);
  }, [selectedWeddingId]);

  const wedding = useMemo(
    () => weddings.find((item) => String(item.id) === selectedWeddingId),
    [selectedWeddingId, weddings],
  );

  const { data: guests = [], isLoading: guestsLoading } = useQuery<Guest[]>({
    queryKey: ["/api/weddings", selectedWeddingId, "guests"],
    queryFn: () => apiRequest(`/api/weddings/${selectedWeddingId}/guests`),
    enabled: !!selectedWeddingId,
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/weddings", selectedWeddingId, "tasks"],
    queryFn: () => apiRequest(`/api/weddings/${selectedWeddingId}/tasks`),
    enabled: !!selectedWeddingId,
  });

  const { data: vendors = [], isLoading: vendorsLoading } = useQuery<Vendor[]>({
    queryKey: ["/api/weddings", selectedWeddingId, "vendors"],
    queryFn: () => apiRequest(`/api/weddings/${selectedWeddingId}/vendors`),
    enabled: !!selectedWeddingId,
  });

  const { data: activity = [], isLoading: activityLoading } = useQuery<ActivityLog[]>({
    queryKey: ["/api/weddings", selectedWeddingId, "activity"],
    queryFn: () => apiRequest(`/api/weddings/${selectedWeddingId}/activity`),
    enabled: !!selectedWeddingId,
  });

  // Attendance
  const [selectedEventId, setSelectedEventId] = useState<string>("");

  const { data: events = [], isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/weddings", selectedWeddingId, "events"],
    queryFn: () => apiRequest(`/api/weddings/${selectedWeddingId}/events`),
    enabled: !!selectedWeddingId,
  });

  const { data: attendance = [], isLoading: attendanceLoading } = useQuery<GuestEventRecord[]>({
    queryKey: ["/api/events", selectedEventId, "attendance"],
    queryFn: () => apiRequest(`/api/events/${selectedEventId}/attendance`),
    enabled: !!selectedEventId,
  });

  const toggleAttendance = useMutation({
    mutationFn: async ({ guest, record }: { guest: Guest; record: GuestEventRecord | undefined }) => {
      if (!selectedEventId) return;
      if (record) {
        return apiRequest(`/api/guest-events/${record.id}`, {
          method: "PATCH",
          body: { attending: !record.attending },
        });
      }
      return apiRequest(`/api/events/${selectedEventId}/attendance`, {
        method: "POST",
        body: { guestId: guest.id, attending: true },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events", selectedEventId, "attendance"] });
    },
  });

  const attendanceMap = useMemo(
    () => new Map(attendance.map((r) => [r.guestId, r])),
    [attendance],
  );

  const attendingCount = attendance.filter((r) => r.attending).length;

  const selectCreatedWedding = (createdWedding: Wedding) => {
    setSelectedWeddingId(String(createdWedding.id));
    persistSelectedWeddingId(createdWedding.id);
    queryClient.invalidateQueries({ queryKey: ["/api/weddings"] });
  };

  const assignClient = useMutation({
    mutationFn: async () => {
      if (!wedding) throw new Error("Select a wedding first");
      const client = await apiRequest<{ id: number }>("/api/users", {
        method: "POST",
        body: {
          name: clientForm.name,
          email: clientForm.email,
          role: "client",
        },
      });
      return apiRequest<Wedding>(`/api/weddings/${wedding.id}`, {
        method: "PATCH",
        body: { clientId: client.id },
      });
    },
    onSuccess: (updatedWedding) => {
      setClientOpen(false);
      setClientForm({ name: "", email: "" });
      setSelectedWeddingId(String(updatedWedding.id));
      queryClient.invalidateQueries({ queryKey: ["/api/weddings"] });
    },
  });

  const archiveWedding = useMutation({
    mutationFn: async () => {
      if (!wedding) throw new Error("Select a wedding first");
      return apiRequest(`/api/weddings/${wedding.id}/archive`, { method: "PATCH" });
    },
    onSuccess: () => {
      persistSelectedWeddingId("");
      setSelectedWeddingId("");
      queryClient.invalidateQueries({ queryKey: ["/api/weddings"] });
    },
  });

  const openTasks = tasks.filter((task) => task.status !== "completed").length;
  const confirmedGuests = guests.filter((guest) => guest.rsvpStatus === "confirmed").length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Nuptial Workspace</h1>
              <p className="mt-1 text-gray-600">One operational view for guests, tasks, vendors, and activity.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Select value={selectedWeddingId} onValueChange={setSelectedWeddingId}>
                <SelectTrigger className="w-80 bg-white">
                  <SelectValue placeholder={weddingsLoading ? "Loading weddings..." : "Select a wedding"} />
                </SelectTrigger>
                <SelectContent>
                  {weddings.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {formatWeddingLabel(item)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <CreateWeddingForm onCreated={selectCreatedWedding} />
            </div>
          </div>

          {weddingsError && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4 text-sm text-red-800">Could not load weddings. Check API health and database configuration.</CardContent>
            </Card>
          )}

          {!weddingsLoading && weddings.length === 0 && (
            <Card>
              <CardContent className="flex flex-col gap-4 p-6 text-gray-600 sm:flex-row sm:items-center sm:justify-between">
                <span>No active weddings exist yet. Create the first wedding to run the workspace.</span>
                <CreateWeddingForm onCreated={selectCreatedWedding} />
              </CardContent>
            </Card>
          )}

          {wedding && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>{formatWeddingLabel(wedding)}</CardTitle>
                  <CardDescription>
                    {wedding.venue} · {wedding.startDate} to {wedding.endDate}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    <div className="rounded-md border bg-white p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500"><Users className="h-4 w-4" /> Guests</div>
                      <div className="mt-2 text-2xl font-semibold">{guests.length}</div>
                      <div className="text-xs text-gray-500">{confirmedGuests} confirmed</div>
                    </div>
                    <div className="rounded-md border bg-white p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500"><CheckSquare className="h-4 w-4" /> Tasks</div>
                      <div className="mt-2 text-2xl font-semibold">{tasks.length}</div>
                      <div className="text-xs text-gray-500">{openTasks} open</div>
                    </div>
                    <div className="rounded-md border bg-white p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500"><Handshake className="h-4 w-4" /> Vendors</div>
                      <div className="mt-2 text-2xl font-semibold">{vendors.length}</div>
                      <div className="text-xs text-gray-500">Assigned to this wedding</div>
                    </div>
                    <div className="rounded-md border bg-white p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500"><Calendar className="h-4 w-4" /> Status</div>
                      <div className="mt-2 text-2xl font-semibold capitalize">{wedding.status}</div>
                      <div className="text-xs text-gray-500">Client ID: {wedding.clientId || "Not assigned"}</div>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Dialog open={clientOpen} onOpenChange={setClientOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline"><Users className="mr-2 h-4 w-4" />{wedding.clientId ? "Update Client" : "Add Client"}</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Assign Client</DialogTitle>
                          <DialogDescription>Create or reuse a client profile and link it to this wedding.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="client-name">Client name</Label>
                            <Input id="client-name" value={clientForm.name} onChange={(event) => setClientForm({ ...clientForm, name: event.target.value })} />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="client-email">Client email</Label>
                            <Input id="client-email" type="email" value={clientForm.email} onChange={(event) => setClientForm({ ...clientForm, email: event.target.value })} />
                          </div>
                          {assignClient.error && <div className="text-sm text-red-600">{assignClient.error.message}</div>}
                          <Button className="w-full" disabled={!clientForm.name || !clientForm.email || assignClient.isPending} onClick={() => assignClient.mutate()}>
                            {assignClient.isPending ? "Assigning..." : "Assign Client"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Link href="/guests"><Button onClick={() => persistSelectedWeddingId(wedding.id)}><Plus className="mr-2 h-4 w-4" />Add Guest</Button></Link>
                    <Link href="/tasks"><Button variant="outline" onClick={() => persistSelectedWeddingId(wedding.id)}><Plus className="mr-2 h-4 w-4" />Add Task</Button></Link>
                    <Link href="/vendors"><Button variant="outline" onClick={() => persistSelectedWeddingId(wedding.id)}><Plus className="mr-2 h-4 w-4" />Add Vendor</Button></Link>
                    <Button variant="outline" disabled={archiveWedding.isPending} onClick={() => archiveWedding.mutate()}><Archive className="mr-2 h-4 w-4" />Archive</Button>
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="guests" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="guests">Guests</TabsTrigger>
                  <TabsTrigger value="tasks">Tasks</TabsTrigger>
                  <TabsTrigger value="vendors">Vendors</TabsTrigger>
                  <TabsTrigger value="attendance">
                    <ClipboardCheck className="h-3 w-3 mr-1" />Attendance
                  </TabsTrigger>
                  <TabsTrigger value="activity">Activity</TabsTrigger>
                  <TabsTrigger value="ai-notes"><Brain className="h-3 w-3 mr-1" />AI Notes</TabsTrigger>
                </TabsList>

                <TabsContent value="guests">
                  <Card>
                    <CardHeader><CardTitle>Guests</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                      {guestsLoading ? <EmptyState>Loading guests...</EmptyState> : guests.length === 0 ? <EmptyState>No guests yet.</EmptyState> : guests.slice(0, 8).map((guest) => (
                        <div key={guest.id} className="flex justify-between rounded-md border p-3">
                          <span className="font-medium">{guest.name}</span>
                          <span className="text-sm capitalize text-gray-500">{guest.rsvpStatus}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="tasks">
                  <Card>
                    <CardHeader><CardTitle>Tasks</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                      {tasksLoading ? <EmptyState>Loading tasks...</EmptyState> : tasks.length === 0 ? <EmptyState>No tasks yet.</EmptyState> : tasks.slice(0, 8).map((task) => {
                        const status = task.status || "pending";
                        return (
                          <div key={task.id} className="flex justify-between rounded-md border p-3">
                            <span className="font-medium">{task.title}</span>
                            <span className="text-sm capitalize text-gray-500">{status.replace("_", " ")}</span>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="vendors">
                  <Card>
                    <CardHeader><CardTitle>Vendors</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                      {vendorsLoading ? <EmptyState>Loading vendors...</EmptyState> : vendors.length === 0 ? <EmptyState>No vendors yet.</EmptyState> : vendors.slice(0, 8).map((vendor) => (
                        <div key={vendor.id} className="flex justify-between rounded-md border p-3">
                          <span className="font-medium">{vendor.name}</span>
                          <span className="text-sm text-gray-500">{vendor.category}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="attendance">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <ClipboardCheck className="h-5 w-5" />Event Attendance
                      </CardTitle>
                      <CardDescription>Mark which guests are attending each event.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {eventsLoading ? (
                        <EmptyState>Loading events…</EmptyState>
                      ) : events.length === 0 ? (
                        <EmptyState>No events found for this wedding. Create events first.</EmptyState>
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <Select value={selectedEventId} onValueChange={setSelectedEventId}>
                              <SelectTrigger className="w-72">
                                <SelectValue placeholder="Select an event" />
                              </SelectTrigger>
                              <SelectContent>
                                {events.map((ev) => (
                                  <SelectItem key={ev.id} value={String(ev.id)}>
                                    Day {ev.day} · {ev.name} ({ev.startTime}–{ev.endTime})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {selectedEventId && (
                              <span className="text-sm text-gray-500">
                                {attendingCount} / {guests.length} attending
                              </span>
                            )}
                          </div>

                          {selectedEventId && (
                            attendanceLoading ? (
                              <EmptyState>Loading attendance…</EmptyState>
                            ) : guests.length === 0 ? (
                              <EmptyState>No guests added to this wedding yet.</EmptyState>
                            ) : (
                              <div className="space-y-2">
                                {guests.map((guest) => {
                                  const record = attendanceMap.get(guest.id);
                                  const attending = record?.attending ?? false;
                                  return (
                                    <div
                                      key={guest.id}
                                      className="flex items-center justify-between rounded-md border p-3"
                                    >
                                      <div>
                                        <span className="font-medium">{guest.name}</span>
                                        {guest.rsvpStatus && (
                                          <span className="ml-2 text-xs text-gray-500 capitalize">
                                            RSVP: {guest.rsvpStatus}
                                          </span>
                                        )}
                                      </div>
                                      <Button
                                        size="sm"
                                        variant={attending ? "default" : "outline"}
                                        disabled={toggleAttendance.isPending}
                                        onClick={() => toggleAttendance.mutate({ guest, record })}
                                      >
                                        {attending ? (
                                          <><CheckSquare className="h-3 w-3 mr-1" />Present</>
                                        ) : (
                                          "Mark Present"
                                        )}
                                      </Button>
                                    </div>
                                  );
                                })}
                              </div>
                            )
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="activity">
                  <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" />Activity</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                      {activityLoading ? <EmptyState>Loading activity...</EmptyState> : activity.length === 0 ? <EmptyState>No activity logged yet.</EmptyState> : activity.slice(0, 10).map((item) => (
                        <div key={item.id} className="rounded-md border p-3">
                          <div className="font-medium capitalize">{item.entityType} {item.action}</div>
                          <div className="text-xs text-gray-500">{new Date(item.createdAt).toLocaleString()}</div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="ai-notes">
                  <AiNotesTab weddingId={selectedWeddingId ? Number(selectedWeddingId) : null} />
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
