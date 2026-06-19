import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  Plus, Phone, MessageCircle, Calendar, DollarSign, FileText,
  ChevronRight, Edit2, Trash2, Copy, CheckCircle, X, BookOpen, Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import type { ConsultationLead } from "@shared/schema";

// ─── Constants ───────────────────────────────────────────────────────────────

const PIPELINE_STAGES: { key: string; label: string; color: string }[] = [
  { key: "new_lead",               label: "New Lead",              color: "bg-gray-700" },
  { key: "discovery_scheduled",    label: "Discovery Scheduled",   color: "bg-blue-900" },
  { key: "discovery_done",         label: "Discovery Done",        color: "bg-indigo-900" },
  { key: "consultation_offered",   label: "Consultation Offered",  color: "bg-yellow-900" },
  { key: "consultation_paid",      label: "Consultation Paid",     color: "bg-amber-900" },
  { key: "consultation_delivered", label: "Delivered",             color: "bg-green-900" },
  { key: "proposal_sent",          label: "Proposal Sent",         color: "bg-teal-900" },
  { key: "planning_signed",        label: "Planning Signed",       color: "bg-emerald-900" },
  { key: "lost",                   label: "Lost",                  color: "bg-red-900" },
];

const STAGE_BADGE: Record<string, string> = {
  new_lead: "bg-gray-700 text-gray-200",
  discovery_scheduled: "bg-blue-900 text-blue-200",
  discovery_done: "bg-indigo-900 text-indigo-200",
  consultation_offered: "bg-yellow-900 text-yellow-200",
  consultation_paid: "bg-amber-800 text-amber-200",
  consultation_delivered: "bg-green-900 text-green-200",
  proposal_sent: "bg-teal-900 text-teal-200",
  planning_signed: "bg-emerald-800 text-emerald-200",
  lost: "bg-red-900 text-red-200",
};

const SOURCE_OPTIONS = ["instagram", "whatsapp", "referral", "website", "landing_page", "cold_outreach", "other"];
const BUDGET_OPTIONS = ["Under ₹10L", "₹10–25L", "₹25–50L", "₹50L–1Cr", "₹1–3Cr", "₹3Cr+"];

// ─── Discovery Call Script ────────────────────────────────────────────────────

const DISCOVERY_SCRIPT = `PSPL DISCOVERY CALL SCRIPT
Duration: 15–20 minutes

─────────────────────────────────────────
OPENING (2 min)
─────────────────────────────────────────
"Thank you for taking time to speak with us.
I'm [Name] from PSPL Weddings.

This is just a brief call to understand your wedding vision,
see if we're the right fit, and answer any initial questions.

I'll take about 15 minutes. Does that work?"

─────────────────────────────────────────
WEDDING DISCOVERY (8 min)
─────────────────────────────────────────
1. "Tell me about your wedding vision — what feeling do you want it to have?"

2. "When are you planning the wedding?"

3. "Roughly how many guests are you thinking?"

4. "Have you started looking at venues or destinations?"

5. "What's your approximate budget range right now?"

6. "What are your biggest concerns or unknowns at this point?"

7. "Have you worked with a wedding planner before, or is this new territory?"

─────────────────────────────────────────
OFFER MOMENT (3 min)
─────────────────────────────────────────
"Based on what you've shared, I'd recommend starting with our
Wedding Strategy Session.

It's a ₹50,000 engagement where we spend 60 minutes going deep on
your wedding — venue options, realistic budgets, vendor strategy,
risk areas — and we deliver a written Wedding Intelligence Report
and a 90-day planning roadmap.

Most couples come in thinking they know what their wedding costs.
Most leave the session realising it was very different from what
they imagined — and grateful they found out before booking anything.

The fee is adjustable toward your planning retainer if you proceed with us."

─────────────────────────────────────────
HANDLE QUESTIONS
─────────────────────────────────────────
Q: "Is this like a sales call?"
A: "It's a professional consultation. You pay for our expertise and time,
and you walk away with a clear, written picture of your wedding.
There's no obligation to hire us after."

Q: "Why ₹50,000?"
A: "Because we invest serious time in your specific wedding — research,
analysis, a written report. This isn't a generic checklist.
If we save you even ₹5 lakhs on one vendor decision, the session
has paid for itself 10 times over."

Q: "Can we just get a free call first?"
A: "The 15-minute call we're on right now is free. The 60-minute strategy
session — where we actually do the work — is the paid product."

─────────────────────────────────────────
CLOSING (2 min)
─────────────────────────────────────────
"Would you like to go ahead and book a session?
I can send you the payment link right now,
and we'll confirm a date within 24 hours."

OR if hesitant:
"I'll send you our one-pager so you can review it.
If you have questions, just WhatsApp me directly.
We have very limited slots this month — just letting you know."
─────────────────────────────────────────`;

// ─── Follow-up Templates ──────────────────────────────────────────────────────

const FOLLOW_UP_TEMPLATES = [
  {
    label: "Initial Follow-up (after discovery)",
    message: `Hi [Name],

Great speaking with you today!

As discussed, our Wedding Strategy Session is ₹50,000 and includes:
✔ 60-minute strategy call
✔ Wedding Intelligence Report
✔ Budget breakdown
✔ Venue shortlist
✔ 90-day planning roadmap

Payment link: [RAZORPAY LINK]
Bank details: PSPL Weddings | A/C: XXXX | IFSC: XXXX

Once payment is confirmed, we'll send a calendar link within 2 hours.

Happy to answer any questions — just reply here.

Warm regards,
[Your Name]
PSPL Weddings`,
  },
  {
    label: "24-hour Follow-up (no response)",
    message: `Hi [Name],

Just following up on our conversation yesterday about the Wedding Strategy Session.

Wanted to make sure you had everything you needed.

The fee is ₹50,000 and slots this month are limited.

Are you ready to go ahead, or do you have questions I can answer?

[Your Name] — PSPL Weddings`,
  },
  {
    label: "3-day Follow-up",
    message: `Hi [Name],

Circling back on the PSPL Wedding Strategy Session.

I know planning a wedding feels overwhelming at first — that's exactly why this session exists. Couples leave with clarity, a real budget, and a plan.

If timing is the issue, we can hold a slot for you for this week.

Happy to jump on a quick call if that helps.

[Your Name]`,
  },
  {
    label: "Payment Confirmed — Booking Confirmation",
    message: `Hi [Name],

Payment received — thank you!

Your Wedding Strategy Session is confirmed.

Next step: Book your time slot here → [CALENDAR LINK]

Before the session, please complete our pre-session questionnaire
(takes ~10 minutes): [FORM LINK]

The more detail you share, the more valuable your session will be.

Looking forward to helping plan your wedding.

Warm regards,
[Your Name]
PSPL Weddings`,
  },
  {
    label: "Post-Session — Report Delivery",
    message: `Hi [Name],

Your Wedding Intelligence Report is ready.

Please find it attached (PDF).

Key highlights:
• Budget range: [X]
• Recommended venues: [X, Y, Z]
• Primary risk areas: [summary]
• 90-day roadmap: starts [date]

As discussed, our planning proposal is also attached.

Happy to walk you through it on a brief call — let me know a time that works.

Warm regards,
[Your Name]
PSPL Weddings`,
  },
];

// ─── Report Template ──────────────────────────────────────────────────────────

const REPORT_TEMPLATE = `PSPL WEDDING INTELLIGENCE REPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Client:          [Client Name]
Session Date:    [Date]
Strategist:      [PSPL Team Member]
Prepared by:     PSPL Weddings

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. EXECUTIVE SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[2–3 lines: who they are, what they want, key insight from the session]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
2. WEDDING VISION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Wedding Date:         [Date / Month & Year]
Guests:               [Number]
Destination/City:     [Location]
Style & Feeling:      [e.g. Luxurious, intimate, heritage, destination]
Key Priorities:       [e.g. photography, décor, food]
Non-negotiables:      [e.g. specific venue type, religious requirements]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
3. REALISTIC BUDGET ANALYSIS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Client's stated budget:   ₹[X]
PSPL realistic estimate:  ₹[Y] – ₹[Z]

Breakdown:
• Venue:           ₹[X] – ₹[Y]
• Catering:        ₹[X] – ₹[Y]  (₹[X] per head)
• Décor & Florals: ₹[X] – ₹[Y]
• Photography:     ₹[X] – ₹[Y]
• Entertainment:   ₹[X] – ₹[Y]
• Logistics:       ₹[X] – ₹[Y]
• Miscellaneous:   ₹[X] – ₹[Y]  (buffer ~10–15%)

Budget Gap Analysis:
[Note if there is a gap between expectation and reality, and how to bridge it]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
4. VENUE RECOMMENDATIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[3–5 curated options]

Option 1: [Venue Name], [City]
  Capacity:   [X] guests
  Price Range: ₹[X] – ₹[Y]  (F&B inclusive / exclusive)
  Pros:        [Key strengths]
  Cons:        [Limitations]
  PSPL Note:   [Our specific insight / experience with this venue]

[Repeat for options 2–5]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
5. VENDOR RECOMMENDATIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Photography:   [Name] — ₹[X]–[Y] | [1-line note]
Décor:         [Name] — ₹[X]–[Y] | [1-line note]
Catering:      [Name] — ₹[X]–[Y] | [1-line note]
Entertainment: [Name] — ₹[X]–[Y] | [1-line note]
Coordination:  PSPL Weddings (see Planning Proposal)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
6. RISK AREAS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[3–5 specific risks for this wedding]

1. [Risk]: [Explanation + how to mitigate]
2. [Risk]: [Explanation + how to mitigate]
3. [Risk]: [Explanation + how to mitigate]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
7. 90-DAY WEDDING ROADMAP
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Month 1 — Foundation
  □ Finalise date
  □ Book venue
  □ Confirm planner / PSPL engagement
  □ Set final guest list

Month 2 — Vendor Contracts
  □ Book photographer
  □ Book décor team
  □ Brief catering team
  □ Confirm accommodation block

Month 3 — Execution Prep
  □ Send save-the-dates
  □ Finalise menus
  □ Brief entertainment
  □ Create day-of runsheet

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
8. NEXT STEPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[ ] Review the attached PSPL Planning Proposal
[ ] Decide on planner by [date]
[ ] Book venue within [X weeks] to secure date

Questions? WhatsApp: [PSPL Number]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Prepared by PSPL Weddings | Confidential
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

// ─── API helpers ──────────────────────────────────────────────────────────────

async function fetchLeads(): Promise<ConsultationLead[]> {
  const res = await fetch("/api/consultation/leads");
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

async function createLead(data: Partial<ConsultationLead>) {
  const res = await fetch("/api/consultation/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create");
  return res.json();
}

async function updateLead(id: string, data: Partial<ConsultationLead>) {
  const res = await fetch(`/api/consultation/leads/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update");
  return res.json();
}

async function deleteLead(id: string) {
  const res = await fetch(`/api/consultation/leads/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete");
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ConsultationFunnelPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [editLead, setEditLead] = useState<ConsultationLead | null>(null);
  const [newLeadOpen, setNewLeadOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("pipeline");

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ["consultation-leads"],
    queryFn: fetchLeads,
  });

  const createMutation = useMutation({
    mutationFn: createLead,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["consultation-leads"] }); setNewLeadOpen(false); },
    onError: () => toast({ title: "Failed to add lead", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ConsultationLead> }) => updateLead(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["consultation-leads"] }); setEditLead(null); },
    onError: () => toast({ title: "Failed to update", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteLead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["consultation-leads"] }),
  });

  // Stats
  const stats = {
    total: leads.length,
    paid: leads.filter((l) => l.status === "consultation_paid" || l.status === "consultation_delivered" || l.status === "proposal_sent" || l.status === "planning_signed").length,
    revenue: leads.filter((l) => l.paymentStatus === "received").reduce((acc, l) => acc + (l.paymentAmount ?? 50000), 0),
    signed: leads.filter((l) => l.status === "planning_signed").length,
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <div className="border-b border-[#1a1a1a] px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Wedding Strategy Session™ — Funnel</h1>
          <p className="text-gray-500 text-sm mt-0.5">Lead pipeline · Scripts · Templates · Report</p>
        </div>
        <div className="flex gap-3">
          <a href="/strategy-session" target="_blank">
            <Button variant="outline" className="border-[#2a2a2a] text-gray-400 hover:text-white rounded-none text-sm">
              View Landing Page
            </Button>
          </a>
          <Button
            onClick={() => setNewLeadOpen(true)}
            className="bg-[#c9a96e] hover:bg-[#b8934a] text-black font-semibold rounded-none"
          >
            <Plus size={16} className="mr-2" /> Add Lead
          </Button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 border-b border-[#1a1a1a]">
        {[
          { label: "Total Leads", value: stats.total },
          { label: "Paid Sessions", value: stats.paid },
          { label: "Revenue Received", value: `₹${(stats.revenue / 100000).toFixed(1)}L` },
          { label: "Planning Signed", value: stats.signed },
        ].map(({ label, value }) => (
          <div key={label} className="px-6 py-4 border-r border-[#1a1a1a] last:border-r-0">
            <div className="text-2xl font-light text-[#c9a96e]">{value}</div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Main tabs */}
      <div className="px-6 pt-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-[#111] border border-[#2a2a2a] rounded-none mb-6">
            <TabsTrigger value="pipeline" className="rounded-none data-[state=active]:bg-[#c9a96e] data-[state=active]:text-black">Pipeline</TabsTrigger>
            <TabsTrigger value="script" className="rounded-none data-[state=active]:bg-[#c9a96e] data-[state=active]:text-black">Discovery Script</TabsTrigger>
            <TabsTrigger value="templates" className="rounded-none data-[state=active]:bg-[#c9a96e] data-[state=active]:text-black">Follow-up Templates</TabsTrigger>
            <TabsTrigger value="report" className="rounded-none data-[state=active]:bg-[#c9a96e] data-[state=active]:text-black">Report Template</TabsTrigger>
          </TabsList>

          {/* ── Pipeline ── */}
          <TabsContent value="pipeline">
            {isLoading ? (
              <div className="text-gray-500 text-center py-20">Loading leads...</div>
            ) : leads.length === 0 ? (
              <div className="text-center py-20 text-gray-600">
                <div className="text-lg mb-2">No leads yet.</div>
                <div className="text-sm mb-6">Add your first lead or share the landing page to capture enquiries.</div>
                <Button onClick={() => setNewLeadOpen(true)} className="bg-[#c9a96e] text-black rounded-none">
                  <Plus size={16} className="mr-2" /> Add First Lead
                </Button>
              </div>
            ) : (
              <div className="space-y-3 pb-10">
                {PIPELINE_STAGES.map(({ key, label }) => {
                  const stageLeads = leads.filter((l) => l.status === key);
                  if (stageLeads.length === 0) return null;
                  return (
                    <div key={key}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs text-gray-500 uppercase tracking-widest">{label}</span>
                        <span className="text-xs text-gray-600">({stageLeads.length})</span>
                      </div>
                      <div className="grid gap-2">
                        {stageLeads.map((lead) => (
                          <LeadCard
                            key={lead.id}
                            lead={lead}
                            onEdit={() => setEditLead(lead)}
                            onDelete={() => {
                              if (confirm(`Delete lead for ${lead.name}?`)) deleteMutation.mutate(lead.id);
                            }}
                            onStatusChange={(status) => updateMutation.mutate({ id: lead.id, data: { status } })}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ── Discovery Script ── */}
          <TabsContent value="script">
            <ScriptBlock content={DISCOVERY_SCRIPT} />
          </TabsContent>

          {/* ── Follow-up Templates ── */}
          <TabsContent value="templates">
            <div className="space-y-4 pb-10">
              {FOLLOW_UP_TEMPLATES.map(({ label, message }) => (
                <TemplateBlock key={label} label={label} message={message} />
              ))}
            </div>
          </TabsContent>

          {/* ── Report Template ── */}
          <TabsContent value="report">
            <ScriptBlock content={REPORT_TEMPLATE} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Lead Dialog */}
      <LeadFormDialog
        open={newLeadOpen}
        onClose={() => setNewLeadOpen(false)}
        onSubmit={(data) => createMutation.mutate(data)}
        loading={createMutation.isPending}
      />

      {/* Edit Lead Dialog */}
      {editLead && (
        <LeadFormDialog
          open={!!editLead}
          initialData={editLead}
          onClose={() => setEditLead(null)}
          onSubmit={(data) => updateMutation.mutate({ id: editLead.id, data })}
          loading={updateMutation.isPending}
        />
      )}
    </div>
  );
}

// ─── Lead Card ────────────────────────────────────────────────────────────────

function LeadCard({
  lead, onEdit, onDelete, onStatusChange,
}: {
  lead: ConsultationLead;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (status: string) => void;
}) {
  const stageLabel = PIPELINE_STAGES.find((s) => s.key === lead.status)?.label ?? lead.status;
  const badgeClass = STAGE_BADGE[lead.status] ?? "bg-gray-700 text-gray-200";
  const whatsapp = lead.phone
    ? `https://wa.me/${lead.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${lead.name}, following up on your PSPL Wedding Strategy Session enquiry.`)}`
    : null;

  return (
    <div className="border border-[#2a2a2a] bg-[#111] p-4 flex items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1 flex-wrap">
          <span className="font-semibold text-white">{lead.name}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${badgeClass}`}>{stageLabel}</span>
          {lead.paymentStatus === "received" && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-900 text-emerald-200 flex items-center gap-1">
              <CheckCircle size={10} /> Paid
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-gray-400">
          <span className="flex items-center gap-1"><Phone size={12} />{lead.phone}</span>
          {lead.destination && <span className="flex items-center gap-1"><ChevronRight size={12} />{lead.destination}</span>}
          {lead.budget && <span className="flex items-center gap-1"><DollarSign size={12} />{lead.budget}</span>}
          {lead.source && <span className="text-gray-600 text-xs">{lead.source}</span>}
          {lead.assignedTo && <span className="text-[#c9a96e] text-xs">→ {lead.assignedTo}</span>}
        </div>
        {lead.notes && <div className="mt-1 text-xs text-gray-600 truncate">{lead.notes}</div>}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Select onValueChange={onStatusChange} defaultValue={lead.status}>
          <SelectTrigger className="h-7 w-44 text-xs bg-[#0a0a0a] border-[#2a2a2a] text-gray-300 rounded-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#111] border-[#2a2a2a]">
            {PIPELINE_STAGES.map(({ key, label }) => (
              <SelectItem key={key} value={key} className="text-gray-300 text-xs">{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="icon" className="h-7 w-7 text-green-500 hover:text-green-400">
              <MessageCircle size={14} />
            </Button>
          </a>
        )}
        <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-white" onClick={onEdit}>
          <Edit2 size={14} />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-400" onClick={onDelete}>
          <Trash2 size={14} />
        </Button>
      </div>
    </div>
  );
}

// ─── Lead Form Dialog ─────────────────────────────────────────────────────────

function LeadFormDialog({
  open, initialData, onClose, onSubmit, loading,
}: {
  open: boolean;
  initialData?: Partial<ConsultationLead>;
  onClose: () => void;
  onSubmit: (data: any) => void;
  loading: boolean;
}) {
  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      name: initialData?.name ?? "",
      phone: initialData?.phone ?? "",
      email: initialData?.email ?? "",
      weddingDate: initialData?.weddingDate ?? "",
      guestCount: initialData?.guestCount ?? "",
      destination: initialData?.destination ?? "",
      budget: initialData?.budget ?? "",
      source: initialData?.source ?? "",
      assignedTo: initialData?.assignedTo ?? "",
      notes: initialData?.notes ?? "",
      status: initialData?.status ?? "new_lead",
      paymentStatus: initialData?.paymentStatus ?? "pending",
      paymentAmount: initialData?.paymentAmount ?? 50000,
      paymentRef: initialData?.paymentRef ?? "",
      reportNotes: initialData?.reportNotes ?? "",
    },
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="bg-[#111] border-[#2a2a2a] text-white max-w-2xl max-h-[90vh] overflow-y-auto rounded-none">
        <DialogHeader>
          <DialogTitle className="text-white">{initialData ? "Edit Lead" : "Add New Lead"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Name *</Label>
              <Input {...register("name", { required: true })} className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none" />
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Phone *</Label>
              <Input {...register("phone", { required: true })} className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Email</Label>
              <Input {...register("email")} type="email" className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none" />
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Wedding Date</Label>
              <Input {...register("weddingDate")} type="date" className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Guests</Label>
              <Input {...register("guestCount")} type="number" className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none" />
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Destination</Label>
              <Input {...register("destination")} className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none" />
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Budget</Label>
              <Select onValueChange={(v) => setValue("budget", v)} defaultValue={initialData?.budget ?? ""}>
                <SelectTrigger className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent className="bg-[#111] border-[#2a2a2a]">
                  {BUDGET_OPTIONS.map((o) => <SelectItem key={o} value={o} className="text-white">{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Source</Label>
              <Select onValueChange={(v) => setValue("source", v)} defaultValue={initialData?.source ?? ""}>
                <SelectTrigger className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none">
                  <SelectValue placeholder="Source" />
                </SelectTrigger>
                <SelectContent className="bg-[#111] border-[#2a2a2a]">
                  {SOURCE_OPTIONS.map((o) => <SelectItem key={o} value={o} className="text-white capitalize">{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Assigned To</Label>
              <Input {...register("assignedTo")} placeholder="Pankhury / Mitika" className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none" />
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Status</Label>
              <Select onValueChange={(v) => setValue("status", v)} defaultValue={initialData?.status ?? "new_lead"}>
                <SelectTrigger className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#111] border-[#2a2a2a]">
                  {PIPELINE_STAGES.map(({ key, label }) => <SelectItem key={key} value={key} className="text-white">{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Payment Status</Label>
              <Select onValueChange={(v) => setValue("paymentStatus", v)} defaultValue={initialData?.paymentStatus ?? "pending"}>
                <SelectTrigger className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#111] border-[#2a2a2a]">
                  {["pending", "received", "refunded"].map((o) => <SelectItem key={o} value={o} className="text-white capitalize">{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Amount (₹)</Label>
              <Input {...register("paymentAmount")} type="number" defaultValue={50000} className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none" />
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Payment Ref</Label>
              <Input {...register("paymentRef")} placeholder="UTR / Razorpay ID" className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none" />
            </div>
          </div>

          <div>
            <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Notes</Label>
            <Textarea {...register("notes")} rows={2} className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none resize-none" />
          </div>

          <div>
            <Label className="text-gray-400 text-xs uppercase tracking-widest mb-1 block">Report Notes (internal)</Label>
            <Textarea {...register("reportNotes")} rows={2} placeholder="Key findings, venue shortlist, budget gaps..." className="bg-[#0a0a0a] border-[#2a2a2a] text-white rounded-none resize-none" />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose} className="text-gray-400 rounded-none">Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-[#c9a96e] hover:bg-[#b8934a] text-black font-semibold rounded-none">
              {loading ? "Saving..." : "Save Lead"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Script / Report block ────────────────────────────────────────────────────

function ScriptBlock({ content }: { content: string }) {
  const { toast } = useToast();
  return (
    <div className="relative pb-10">
      <Button
        variant="ghost"
        size="sm"
        className="absolute top-2 right-2 text-gray-500 hover:text-white rounded-none text-xs"
        onClick={() => { navigator.clipboard.writeText(content); toast({ title: "Copied to clipboard" }); }}
      >
        <Copy size={13} className="mr-1" /> Copy
      </Button>
      <pre className="bg-[#0a0a0a] border border-[#1a1a1a] p-6 text-xs text-gray-300 leading-relaxed whitespace-pre-wrap font-mono overflow-auto max-h-[70vh]">
        {content}
      </pre>
    </div>
  );
}

function TemplateBlock({ label, message }: { label: string; message: string }) {
  const { toast } = useToast();
  return (
    <div className="border border-[#2a2a2a] bg-[#111]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a2a]">
        <span className="text-sm font-medium text-white">{label}</span>
        <Button
          variant="ghost"
          size="sm"
          className="text-gray-500 hover:text-white rounded-none text-xs"
          onClick={() => { navigator.clipboard.writeText(message); toast({ title: "Copied" }); }}
        >
          <Copy size={13} className="mr-1" /> Copy
        </Button>
      </div>
      <pre className="px-4 py-4 text-xs text-gray-400 leading-relaxed whitespace-pre-wrap font-mono">
        {message}
      </pre>
    </div>
  );
}
