import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Edit, IndianRupee, Plus, Trash2, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { ColdLeadAlert } from "@/components/notifications/ColdLeadAlert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import type { Lead } from "@shared/schema";

type LeadWithDates = Lead & {
  lastContactDate?: string | null;
  nextFollowUpDate?: string | null;
  expectedRevenue?: string | null;
  estimatedCost?: string | null;
  expectedProfitAmount?: string | null;
  expectedProfitPercentage?: string | null;
  expectedWeightedProfit?: string | null;
  profitMode?: string | null;
  profitNotes?: string | null;
  eventDates?: unknown;
  owner?: string | null;
  proposalSentAt?: string | null;
  wonLostReason?: string | null;
  clientPreference?: string | null;
  communicationPreference?: string | null;
  decisionMaker?: string | null;
  importantNotes?: string | null;
  riskNotes?: string | null;
};

type LeadFormState = {
  clientName: string;
  eventType: string;
  eventDate: string;
  venue: string;
  clientBudget: string;
  quoteValue: string;
  currentStage: string;
  status: string;
  probability: string;
  owner: string;
  proposalSentAt: string;
  wonLostReason: string;
  lastContactDate: string;
  nextAction: string;
  nextActionDate: string;
  clientPreference: string;
  communicationPreference: string;
  decisionMaker: string;
  importantNotes: string;
  riskNotes: string;
  notes: string;
  eventDates: EventDateItem[];
  expectedRevenue: string;
  estimatedCost: string;
  expectedProfitAmount: string;
  profitMode: "manual" | "auto";
  profitNotes: string;
};

type EventDateItem = {
  functionName: string;
  date: string;
  time: string;
  venue: string;
  notes: string;
};

const emptyForm: LeadFormState = {
  clientName: "",
  eventType: "",
  eventDate: "",
  venue: "",
  clientBudget: "",
  quoteValue: "",
  currentStage: "New",
  status: "active",
  probability: "25",
  owner: "",
  proposalSentAt: "",
  wonLostReason: "",
  lastContactDate: "",
  nextAction: "",
  nextActionDate: "",
  clientPreference: "",
  communicationPreference: "",
  decisionMaker: "",
  importantNotes: "",
  riskNotes: "",
  notes: "",
  eventDates: [],
  expectedRevenue: "",
  estimatedCost: "",
  expectedProfitAmount: "",
  profitMode: "manual",
  profitNotes: "",
};

const stages = ["New", "Call Booked", "Proposal Sent", "Follow-Up", "Won", "Lost"];
const statuses = ["active", "won", "lost", "on-hold"];

const stageColors: Record<string, string> = {
  New: "bg-blue-100 text-blue-800",
  "Call Booked": "bg-yellow-100 text-yellow-800",
  "Proposal Sent": "bg-purple-100 text-purple-800",
  "Follow-Up": "bg-orange-100 text-orange-800",
  Won: "bg-green-100 text-green-800",
  Lost: "bg-red-100 text-red-800",
};

const statusColors: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800",
  won: "bg-green-100 text-green-800",
  lost: "bg-red-100 text-red-800",
  "on-hold": "bg-gray-100 text-gray-800",
};

function toDateInput(value?: string | null) {
  if (!value) return "";
  return value.includes("T") ? value.split("T")[0] : value;
}

function toProbabilityPercent(value: unknown) {
  const numeric = Number(value) || 0;
  return String(Math.round(numeric <= 1 ? numeric * 100 : numeric));
}

function extractNoteField(notes: string | null | undefined, label: string) {
  const match = (notes || "").match(new RegExp(`${label}:\\s*([^\\n]+)`, "i"));
  return (match?.[1]?.trim() || "").replace(/^₹/, "");
}

function normalizeEventDates(value: unknown): EventDateItem[] {
  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      functionName: item.function_name || item.functionName || "",
      date: item.date || "",
      time: item.time || "",
      venue: item.venue || "",
      notes: item.notes || "",
    }));
  } catch {
    return [];
  }
}

function extractEventDates(notes: string | null | undefined): EventDateItem[] {
  const match = (notes || "").match(/Event dates JSON:\s*(\[.*\])\s*$/im);
  return match ? normalizeEventDates(match[1]) : [];
}

function cleanOperationalNotes(notes: string | null | undefined) {
  return (notes || "")
    .split("\n")
    .filter((line) => !/^(PSPL operational fields:|Venue:|Client budget:|Quote value:|Next action:|Next action date:|Event dates JSON:)/i.test(line.trim()))
    .join("\n")
    .trim();
}

function formFromLead(lead: LeadWithDates): LeadFormState {
  return {
    clientName: lead.clientName || "",
    eventType: lead.eventType || "",
    eventDate: toDateInput(lead.eventDate),
    venue: extractNoteField(lead.notes, "Venue"),
    clientBudget: extractNoteField(lead.notes, "Client budget"),
    quoteValue: String(Number(lead.budgetEstimate || 0) || ""),
    currentStage: lead.currentStage || "New",
    status: lead.status || "active",
    probability: toProbabilityPercent(lead.probability),
    owner: lead.owner || (lead.assignedPlanner ? String(lead.assignedPlanner) : ""),
    proposalSentAt: toDateInput(lead.proposalSentAt),
    wonLostReason: lead.wonLostReason || "",
    lastContactDate: toDateInput(lead.lastContactDate),
    nextAction: extractNoteField(lead.notes, "Next action"),
    nextActionDate: toDateInput(lead.nextFollowUpDate) || extractNoteField(lead.notes, "Next action date"),
    clientPreference: lead.clientPreference || "",
    communicationPreference: lead.communicationPreference || "",
    decisionMaker: lead.decisionMaker || "",
    importantNotes: lead.importantNotes || "",
    riskNotes: lead.riskNotes || "",
    notes: cleanOperationalNotes(lead.notes),
    eventDates: normalizeEventDates(lead.eventDates).length > 0 ? normalizeEventDates(lead.eventDates) : extractEventDates(lead.notes),
    expectedRevenue: String(Number(lead.expectedRevenue || lead.budgetEstimate || 0) || ""),
    estimatedCost: String(Number(lead.estimatedCost || 0) || ""),
    expectedProfitAmount: String(Number(lead.expectedProfitAmount || 0) || ""),
    profitMode: lead.profitMode === "auto" ? "auto" : "manual",
    profitNotes: lead.profitNotes || "",
  };
}

function normalizeLeadPayload(form: LeadFormState) {
  const probabilityPercent = Number(form.probability) || 0;
  const quoteValue = Number(form.quoteValue || form.clientBudget) || 0;
  const probability = probabilityPercent <= 1 ? probabilityPercent : probabilityPercent / 100;

  return {
    clientName: form.clientName.trim(),
    eventType: form.eventType.trim(),
    eventDate: form.eventDate || null,
    venue: form.venue.trim(),
    clientBudget: form.clientBudget ? Number(form.clientBudget) : undefined,
    quoteValue,
    budgetEstimate: quoteValue,
    currentStage: form.currentStage,
    status: form.status,
    probability: Math.max(0, Math.min(1, probability)),
    owner: form.owner.trim(),
    assignedPlanner: (() => {
      const plannerId = Number(form.owner.trim());
      return Number.isFinite(plannerId) && plannerId > 0 ? plannerId : undefined;
    })(),
    proposalSentAt: form.proposalSentAt ? `${form.proposalSentAt}T00:00:00.000Z` : null,
    wonLostReason: form.wonLostReason.trim(),
    lastContactDate: form.lastContactDate ? `${form.lastContactDate}T00:00:00.000Z` : null,
    nextFollowUpDate: form.nextActionDate ? `${form.nextActionDate}T00:00:00.000Z` : null,
    nextAction: form.nextAction.trim(),
    nextActionDate: form.nextActionDate || null,
    clientPreference: form.clientPreference.trim(),
    communicationPreference: form.communicationPreference.trim(),
    decisionMaker: form.decisionMaker.trim(),
    importantNotes: form.importantNotes.trim(),
    riskNotes: form.riskNotes.trim(),
    notes: form.notes.trim(),
    eventDates: form.eventDates,
    expectedRevenue: form.expectedRevenue ? Number(form.expectedRevenue) : quoteValue || undefined,
    estimatedCost: form.estimatedCost ? Number(form.estimatedCost) : undefined,
    expectedProfitAmount: form.expectedProfitAmount ? Number(form.expectedProfitAmount) : undefined,
    profitMode: form.profitMode,
    profitNotes: form.profitNotes.trim(),
  };
}

function updateEventDateItem(items: EventDateItem[], index: number, field: keyof EventDateItem, value: string) {
  return items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item);
}

export default function LeadsPage() {
  return (
    <PermissionGate permission="canViewLeads" showError>
      <LeadsPageContent />
    </PermissionGate>
  );
}

function LeadsPageContent() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [selectedStage, setSelectedStage] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadWithDates | null>(null);
  const [form, setForm] = useState<LeadFormState>(emptyForm);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: leads = [], isLoading } = useQuery<LeadWithDates[]>({
    queryKey: ["/api/leads"],
  });

  const saveLeadMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: number | string; payload: ReturnType<typeof normalizeLeadPayload> }) =>
      id
        ? apiRequest(`/api/leads/${id}`, { method: "PATCH", body: payload })
        : apiRequest("/api/leads", { method: "POST", body: payload }),
    onSuccess: async (savedLead: LeadWithDates) => {
      queryClient.setQueryData<LeadWithDates[]>(["/api/leads"], (current = []) => {
        const exists = current.some((lead) => String(lead.id) === String(savedLead.id));
        return exists
          ? current.map((lead) => String(lead.id) === String(savedLead.id) ? savedLead : lead)
          : [savedLead, ...current];
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      await queryClient.refetchQueries({ queryKey: ["/api/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: editingLead ? "Lead updated" : "Lead created" });
      setDialogOpen(false);
      setEditingLead(null);
      setForm(emptyForm);
    },
    onError: (error) => {
      toast({
        title: "Lead save failed",
        description: error instanceof Error ? error.message : "Please retry after checking the lead fields.",
        variant: "destructive",
      });
    },
  });

  const convertLeadMutation = useMutation({
    mutationFn: (leadId: number | string) =>
      apiRequest(`/api/leads/${leadId}/convert`, { method: "POST" }),
    onSuccess: async (result: any) => {
      const convertedLead = result?.lead;
      if (convertedLead) {
        queryClient.setQueryData<LeadWithDates[]>(["/api/leads"], (current = []) => {
          const exists = current.some((lead) => String(lead.id) === String(convertedLead.id));
          return exists
            ? current.map((lead) => String(lead.id) === String(convertedLead.id) ? convertedLead : lead)
            : [convertedLead, ...current];
        });
      }
      await queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Lead converted to wedding" });
    },
    onError: (error) => {
      toast({
        title: "Conversion failed",
        description: error instanceof Error ? error.message : "Unable to convert lead to wedding.",
        variant: "destructive",
      });
    },
  });

  const stageUpdateMutation = useMutation({
    mutationFn: ({ id, currentStage }: { id: number | string; currentStage: string }) =>
      apiRequest(`/api/leads/${id}`, { method: "PATCH", body: { currentStage } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/leads"] }),
  });

  const filteredLeads = useMemo(
    () => (selectedStage === "all" ? leads : leads.filter((lead) => lead.currentStage === selectedStage)),
    [leads, selectedStage],
  );

  const stageTabs = [
    { value: "all", label: "All Stages", count: leads.length },
    ...stages.map((stage) => ({
      value: stage,
      label: stage,
      count: leads.filter((lead) => lead.currentStage === stage).length,
    })),
  ];

  const openCreate = () => {
    setEditingLead(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (lead: LeadWithDates) => {
    setEditingLead(lead);
    setForm(formFromLead(lead));
    setDialogOpen(true);
  };

  const updateField = (field: keyof LeadFormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const updateEventDate = (index: number, field: keyof EventDateItem, value: string) => {
    setForm((current) => ({ ...current, eventDates: updateEventDateItem(current.eventDates, index, field, value) }));
  };

  const addEventDate = () => {
    setForm((current) => ({
      ...current,
      eventDates: [...current.eventDates, { functionName: "", date: "", time: "", venue: "", notes: "" }],
    }));
  };

  const removeEventDate = (index: number) => {
    setForm((current) => ({ ...current, eventDates: current.eventDates.filter((_, itemIndex) => itemIndex !== index) }));
  };

  const submitLead = (event: React.FormEvent) => {
    event.preventDefault();
    saveLeadMutation.mutate({ id: editingLead?.id, payload: normalizeLeadPayload(form) });
  };

  const revenue = Number(form.expectedRevenue || form.quoteValue || form.clientBudget) || 0;
  const cost = Number(form.estimatedCost) || 0;
  const manualProfit = Number(form.expectedProfitAmount) || 0;
  const calculatedProfit = form.profitMode === "auto" ? revenue - cost : manualProfit || (revenue && cost ? revenue - cost : 0);
  const calculatedMargin = revenue > 0 ? (calculatedProfit / revenue) * 100 : 0;
  const calculatedWeightedProfit = calculatedProfit * ((Number(form.probability) || 0) / 100);

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-7xl p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl p-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Leads Pipeline</h1>
          <p className="mt-2 text-gray-600">View, edit, and follow up PSPL wedding leads.</p>
        </div>
        <Button onClick={openCreate} className="bg-rose-600 hover:bg-rose-700">
          <Plus className="mr-2 h-4 w-4" />
          Add New Lead
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 rounded-lg bg-gray-100 p-1">
        {stageTabs.map((stage) => (
          <button
            key={stage.value}
            onClick={() => setSelectedStage(stage.value)}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              selectedStage === stage.value ? "bg-white text-rose-600 shadow-sm" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {stage.label} ({stage.count})
          </button>
        ))}
      </div>

      <ColdLeadAlert leads={leads} />

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredLeads.map((lead) => (
          <Card key={lead.id} className="border-l-4 border-l-rose-500 transition-shadow hover:shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-lg text-gray-900">{lead.clientName}</CardTitle>
                  <CardDescription className="mt-1 flex items-center">
                    <Calendar className="mr-1 h-4 w-4" />
                    {lead.eventDate ? new Date(lead.eventDate).toLocaleDateString() : "Date TBD"}
                  </CardDescription>
                </div>
                <div className="flex flex-col gap-1">
                  <Badge className={statusColors[lead.status || "active"] || statusColors.active}>{lead.status || "active"}</Badge>
                  <Badge variant="outline" className={stageColors[lead.currentStage || "New"] || stageColors.New}>
                    {lead.currentStage || "New"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center text-gray-600">
                  <Calendar className="mr-1 h-4 w-4" />
                  {lead.eventType || "Event TBD"}
                </span>
                <span className="flex items-center text-gray-600">
                  <IndianRupee className="mr-1 h-4 w-4" />
                  {Number(lead.budgetEstimate || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm text-green-600">
                <span className="flex items-center">
                  <TrendingUp className="mr-1 h-4 w-4" />
                  {Math.round((Number(lead.probability) || 0) * 100)}% probability
                </span>
                {lead.nextFollowUpDate && <span>Next: {new Date(lead.nextFollowUpDate).toLocaleDateString()}</span>}
              </div>
              {(lead.owner || lead.assignedPlanner || lead.decisionMaker || lead.communicationPreference) && (
                <div className="grid grid-cols-1 gap-1 rounded bg-gray-50 p-2 text-xs text-gray-700">
                  {lead.owner && <span>Assigned Planner / Owner: {lead.owner}</span>}
                  {!lead.owner && lead.assignedPlanner !== undefined && lead.assignedPlanner !== null && (
                    <span>Assigned Planner ID: {lead.assignedPlanner}</span>
                  )}
                  {lead.decisionMaker && <span>Decision maker: {lead.decisionMaker}</span>}
                  {lead.communicationPreference && <span>Comms: {lead.communicationPreference}</span>}
                </div>
              )}
              {isAdmin && lead.expectedProfitAmount && (
                <div className="grid grid-cols-1 gap-2 rounded bg-emerald-50 p-2 text-xs text-emerald-900">
                  <span>Expected Profit: ₹{Number(lead.expectedProfitAmount || 0).toLocaleString()}</span>
                  <span>Margin: {Number(lead.expectedProfitPercentage || 0).toFixed(1)}%</span>
                  <span>Weighted Profit: ₹{Number(lead.expectedWeightedProfit || 0).toLocaleString()}</span>
                </div>
              )}
              {(normalizeEventDates(lead.eventDates).length > 0 || extractEventDates(lead.notes).length > 0) && (
                <div className="rounded bg-blue-50 p-2 text-sm text-blue-900">
                  <div className="font-medium">Event dates</div>
                  <div className="mt-1 space-y-1">
                    {(normalizeEventDates(lead.eventDates).length > 0 ? normalizeEventDates(lead.eventDates) : extractEventDates(lead.notes)).slice(0, 3).map((item, index) => (
                      <div key={`${item.functionName}-${item.date}-${index}`}>
                        {item.functionName || "Function"}: {item.date || "No date set"}{item.time ? `, ${item.time}` : ""}{item.venue ? ` at ${item.venue}` : ""}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {cleanOperationalNotes(lead.notes) && (
                <div className="rounded bg-gray-50 p-2 text-sm text-gray-600">
                  <div className="font-medium text-gray-700">Notes</div>
                  <p className="mt-1 line-clamp-3 whitespace-pre-line">{cleanOperationalNotes(lead.notes)}</p>
                </div>
              )}
              <div className="border-t pt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-gray-500">
                    Added {lead.createdAt ? formatDistanceToNow(new Date(lead.createdAt)) : "recently"} ago
                  </span>
                  <div className="flex gap-2">
                    <Select
                      value={lead.currentStage || "New"}
                      onValueChange={(value) => stageUpdateMutation.mutate({ id: lead.id, currentStage: value })}
                    >
                      <SelectTrigger className="h-8 w-32 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {stages.map((stage) => (
                          <SelectItem key={stage} value={stage}>
                            {stage}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button size="sm" variant="outline" onClick={() => openEdit(lead)}>
                      <Edit className="mr-1 h-3 w-3" />
                      Edit
                    </Button>
                    {lead.status !== "won" && lead.status !== "lost" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => convertLeadMutation.mutate(lead.id)}
                        disabled={convertLeadMutation.isPending}
                      >
                        Convert
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredLeads.length === 0 && (
        <div className="py-12 text-center">
          <div className="mb-2 text-lg text-gray-400">No leads found</div>
          <p className="text-gray-500">{selectedStage === "all" ? "Add the first real lead to begin." : `No leads in ${selectedStage}.`}</p>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingLead ? "Edit Lead" : "Add New Lead"}</DialogTitle>
            <DialogDescription>Save lead details, next action, and operational notes.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submitLead} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Client Name" value={form.clientName} onChange={(value) => updateField("clientName", value)} required />
              <Field label="Event Type" value={form.eventType} onChange={(value) => updateField("eventType", value)} required />
              <Field label="Event Date" type="date" value={form.eventDate} onChange={(value) => updateField("eventDate", value)} />
              <Field label="Venue / Location" value={form.venue} onChange={(value) => updateField("venue", value)} />
              <Field label="Client Budget (₹)" type="number" value={form.clientBudget} onChange={(value) => updateField("clientBudget", value)} />
              <Field label="Quote Value (₹)" type="number" value={form.quoteValue} onChange={(value) => updateField("quoteValue", value)} />
              <Field label="Assigned Planner / Owner" value={form.owner} onChange={(value) => updateField("owner", value)} />
              <Field label="Decision Maker" value={form.decisionMaker} onChange={(value) => updateField("decisionMaker", value)} />
              <div className="space-y-2">
                <Label>Stage</Label>
                <Select value={form.currentStage} onValueChange={(value) => updateField("currentStage", value)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{stages.map((stage) => <SelectItem key={stage} value={stage}>{stage}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(value) => updateField("status", value)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{statuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Field label="Probability (%)" type="number" value={form.probability} onChange={(value) => updateField("probability", value)} />
              <Field label="Proposal Sent Date" type="date" value={form.proposalSentAt} onChange={(value) => updateField("proposalSentAt", value)} />
              <Field label="Last Contact" type="date" value={form.lastContactDate} onChange={(value) => updateField("lastContactDate", value)} />
              <Field label="Next Action" value={form.nextAction} onChange={(value) => updateField("nextAction", value)} />
              <Field label="Next Action Date" type="date" value={form.nextActionDate} onChange={(value) => updateField("nextActionDate", value)} />
              <Field label="Communication Preference" value={form.communicationPreference} onChange={(value) => updateField("communicationPreference", value)} />
              <Field label="Client Preference" value={form.clientPreference} onChange={(value) => updateField("clientPreference", value)} />
            </div>
            <div className="space-y-3 rounded border p-3">
              <div className="flex items-center justify-between">
                <Label>Event Functions / Dates</Label>
                <Button type="button" variant="outline" size="sm" onClick={addEventDate}>
                  <Plus className="mr-1 h-3 w-3" />
                  Add Function
                </Button>
              </div>
              {form.eventDates.length === 0 ? (
                <p className="text-sm text-gray-500">No additional event dates added.</p>
              ) : (
                <div className="space-y-3">
                  {form.eventDates.map((item, index) => (
                    <div key={index} className="grid grid-cols-1 gap-3 rounded bg-gray-50 p-3 md:grid-cols-2">
                      <Field label="Function Name" value={item.functionName} onChange={(value) => updateEventDate(index, "functionName", value)} />
                      <Field label="Date" type="date" value={item.date} onChange={(value) => updateEventDate(index, "date", value)} />
                      <Field label="Time" type="time" value={item.time} onChange={(value) => updateEventDate(index, "time", value)} />
                      <Field label="Venue" value={item.venue} onChange={(value) => updateEventDate(index, "venue", value)} />
                      <div className="space-y-2 md:col-span-2">
                        <Label>Function Notes</Label>
                        <Textarea value={item.notes} onChange={(event) => updateEventDate(index, "notes", event.target.value)} rows={2} />
                      </div>
                      <div className="md:col-span-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => removeEventDate(index)}>
                          <Trash2 className="mr-1 h-3 w-3" />
                          Remove Function
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {isAdmin && (
              <div className="space-y-3 rounded border border-emerald-200 bg-emerald-50 p-3">
                <div>
                  <Label className="text-emerald-900">Admin Profit View</Label>
                  <p className="text-xs text-emerald-800">Hidden from partner and wedding planner executive roles.</p>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field label="Quote / Revenue Value (₹)" type="number" value={form.expectedRevenue} onChange={(value) => updateField("expectedRevenue", value)} />
                  <Field label="Estimated Cost (₹)" type="number" value={form.estimatedCost} onChange={(value) => updateField("estimatedCost", value)} />
                  <div className="space-y-2">
                    <Label>Profit Mode</Label>
                    <Select value={form.profitMode} onValueChange={(value) => updateField("profitMode", value)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual profit</SelectItem>
                        <SelectItem value="auto">Auto: revenue minus cost</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Field label="Expected Profit Override (₹)" type="number" value={form.expectedProfitAmount} onChange={(value) => updateField("expectedProfitAmount", value)} />
                  <div className="rounded bg-white p-3 text-sm text-emerald-900">
                    <div>Profit %: {calculatedMargin.toFixed(1)}%</div>
                    <div>Weighted Profit: ₹{Math.round(calculatedWeightedProfit).toLocaleString()}</div>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Profit Notes</Label>
                    <Textarea value={form.profitNotes} onChange={(event) => updateField("profitNotes", event.target.value)} rows={2} />
                  </div>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(event) => updateField("notes", event.target.value)} rows={4} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Important Notes</Label>
                <Textarea value={form.importantNotes} onChange={(event) => updateField("importantNotes", event.target.value)} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Risk Notes</Label>
                <Textarea value={form.riskNotes} onChange={(event) => updateField("riskNotes", event.target.value)} rows={3} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Won/Lost Reason</Label>
                <Textarea value={form.wonLostReason} onChange={(event) => updateField("wonLostReason", event.target.value)} rows={2} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saveLeadMutation.isPending}>
                {saveLeadMutation.isPending ? "Saving..." : "Save Lead"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input type={type} value={value} required={required} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
