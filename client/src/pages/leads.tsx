import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertLeadsPipelineSchema, type Lead } from "@shared/schema";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { Plus, Phone, Mail, Calendar, DollarSign, User, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

type LeadFormData = z.infer<typeof insertLeadsPipelineSchema>;

const stageColors = {
  "initial-contact": "bg-blue-100 text-blue-800",
  "qualification": "bg-yellow-100 text-yellow-800", 
  "proposal": "bg-purple-100 text-purple-800",
  "negotiation": "bg-orange-100 text-orange-800",
  "closure": "bg-green-100 text-green-800",
} as const;

const statusColors = {
  "active": "bg-emerald-100 text-emerald-800",
  "won": "bg-green-100 text-green-800",
  "lost": "bg-red-100 text-red-800",
  "on-hold": "bg-gray-100 text-gray-800",
} as const;

export default function LeadsPage() {
  const [selectedStage, setSelectedStage] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ["/api/leads"],
  });

  const createLeadMutation = useMutation({
    mutationFn: (data: LeadFormData) => 
      fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      setIsAddDialogOpen(false);
    },
  });

  const updateLeadMutation = useMutation({
    mutationFn: ({ id, ...data }: Partial<Lead> & { id: number }) => 
      fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
    },
  });

  const form = useForm<LeadFormData>({
    resolver: zodResolver(insertLeadsPipelineSchema),
    defaultValues: {
      clientName: "",
      clientEmail: "",
      clientPhone: "",
      eventDate: "",
      eventType: "wedding",
      budgetEstimate: 0,
      currentStage: "initial-contact",
      status: "active",
      probability: 25,
      leadSource: "",
      notes: "",
      assignedTo: 1,
    },
  });

  const filteredLeads = selectedStage === "all" 
    ? leads 
    : leads.filter((lead: Lead) => lead.currentStage === selectedStage);

  const stages = [
    { value: "all", label: "All Stages", count: leads.length },
    { value: "initial-contact", label: "Initial Contact", count: leads.filter((l: Lead) => l.currentStage === "initial-contact").length },
    { value: "qualification", label: "Qualification", count: leads.filter((l: Lead) => l.currentStage === "qualification").length },
    { value: "proposal", label: "Proposal", count: leads.filter((l: Lead) => l.currentStage === "proposal").length },
    { value: "negotiation", label: "Negotiation", count: leads.filter((l: Lead) => l.currentStage === "negotiation").length },
    { value: "closure", label: "Closure", count: leads.filter((l: Lead) => l.currentStage === "closure").length },
  ];

  const handleStageUpdate = (leadId: number, newStage: string) => {
    updateLeadMutation.mutate({ id: leadId, currentStage: newStage });
  };

  const onSubmit = (data: LeadFormData) => {
    createLeadMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 max-w-7xl">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Leads Pipeline</h1>
          <p className="text-gray-600 mt-2">Manage your wedding planning prospects and track conversions</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-rose-600 hover:bg-rose-700">
              <Plus className="w-4 h-4 mr-2" />
              Add New Lead
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Lead</DialogTitle>
              <DialogDescription>
                Enter the details for the new wedding planning prospect.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="clientName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Client Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter client name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="clientPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="+1 (555) 123-4567" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="clientEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="client@example.com" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="eventDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Wedding Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="eventType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Type</FormLabel>
                        <FormControl>
                          <Input placeholder="Wedding, Reception" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="budgetEstimate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget Estimate (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} value={field.value || 0} onChange={e => field.onChange(Number(e.target.value))} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="probability"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Win Probability (%)</FormLabel>
                        <FormControl>
                          <Input type="number" min="0" max="100" {...field} value={field.value || 0} onChange={e => field.onChange(Number(e.target.value))} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="currentStage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Stage</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select stage" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="initial-contact">Initial Contact</SelectItem>
                            <SelectItem value="qualification">Qualification</SelectItem>
                            <SelectItem value="proposal">Proposal</SelectItem>
                            <SelectItem value="negotiation">Negotiation</SelectItem>
                            <SelectItem value="closure">Closure</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="leadSource"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lead Source</FormLabel>
                      <FormControl>
                        <Input placeholder="Website, Referral, Instagram" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Additional notes about the lead..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createLeadMutation.isPending}>
                    {createLeadMutation.isPending ? "Creating..." : "Create Lead"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stage Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 p-1 bg-gray-100 rounded-lg">
        {stages.map((stage) => (
          <button
            key={stage.value}
            onClick={() => setSelectedStage(stage.value)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedStage === stage.value
                ? "bg-white text-rose-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {stage.label} ({stage.count})
          </button>
        ))}
      </div>

      {/* Leads Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLeads.map((lead: Lead) => (
          <Card key={lead.id} className="hover:shadow-lg transition-shadow border-l-4 border-l-rose-500">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg text-gray-900">{lead.clientName}</CardTitle>
                  <CardDescription className="flex items-center mt-1">
                    <Calendar className="w-4 h-4 mr-1" />
                    {lead.weddingDate ? new Date(lead.weddingDate).toLocaleDateString() : "Date TBD"}
                  </CardDescription>
                </div>
                <div className="flex flex-col gap-1">
                  <Badge className={statusColors[lead.status as keyof typeof statusColors]}>
                    {lead.status}
                  </Badge>
                  <Badge variant="outline" className={stageColors[lead.currentStage as keyof typeof stageColors]}>
                    {lead.currentStage.replace("-", " ")}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center text-gray-600">
                  <User className="w-4 h-4 mr-1" />
                  {lead.guestCount} guests
                </span>
                <span className="flex items-center text-gray-600">
                  <DollarSign className="w-4 h-4 mr-1" />
                  ₹{lead.budgetEstimate?.toLocaleString() || "TBD"}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{lead.destination}</span>
                <span className="flex items-center text-green-600">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  {lead.probability}%
                </span>
              </div>

              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Phone className="w-4 h-4" />
                <span>{lead.contactPhone}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Mail className="w-4 h-4" />
                <span className="truncate">{lead.contactEmail}</span>
              </div>

              {lead.notes && (
                <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{lead.notes}</p>
              )}

              <div className="pt-2 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Added {formatDistanceToNow(new Date(lead.createdAt))} ago
                  </span>
                  <Select 
                    value={lead.currentStage} 
                    onValueChange={(value) => handleStageUpdate(lead.id, value)}
                  >
                    <SelectTrigger className="w-32 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="initial-contact">Initial Contact</SelectItem>
                      <SelectItem value="qualification">Qualification</SelectItem>
                      <SelectItem value="proposal">Proposal</SelectItem>
                      <SelectItem value="negotiation">Negotiation</SelectItem>
                      <SelectItem value="closure">Closure</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredLeads.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg mb-2">No leads found</div>
          <p className="text-gray-500">
            {selectedStage === "all" ? "Start by adding your first lead" : `No leads in ${selectedStage.replace("-", " ")} stage`}
          </p>
        </div>
      )}
    </div>
  );
}