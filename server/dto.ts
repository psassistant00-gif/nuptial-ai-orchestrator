import type { File, Guest, Lead, Task, Vendor, Wedding } from "@shared/schema";

function isoDate(value: Date | string | null | undefined) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : value;
}

export function toLeadDto(lead: Lead, options: { includeProfit?: boolean } = {}) {
  const dto: Record<string, unknown> = {
    id: lead.id,
    clientName: lead.clientName,
    contactEmail: lead.contactEmail,
    contactPhone: lead.contactPhone,
    eventType: lead.eventType,
    eventDate: lead.eventDate,
    budgetEstimate: lead.budgetEstimate,
    currentStage: lead.currentStage,
    probability: lead.probability,
    status: lead.status,
    source: lead.source,
    owner: lead.owner,
    proposalSentAt: isoDate(lead.proposalSentAt),
    wonLostReason: lead.wonLostReason,
    clientPreference: lead.clientPreference,
    communicationPreference: lead.communicationPreference,
    decisionMaker: lead.decisionMaker,
    importantNotes: lead.importantNotes,
    riskNotes: lead.riskNotes,
    eventDates: lead.eventDates,
    notes: lead.notes,
    lastContactDate: isoDate(lead.lastContactDate),
    nextFollowUpDate: isoDate(lead.nextFollowUpDate),
    assignedPlanner: lead.assignedPlanner,
    createdAt: isoDate(lead.createdAt),
    updatedAt: isoDate(lead.updatedAt),
  };

  if (options.includeProfit) {
    dto.expectedRevenue = lead.expectedRevenue;
    dto.estimatedCost = lead.estimatedCost;
    dto.expectedProfitAmount = lead.expectedProfitAmount;
    dto.expectedProfitPercentage = lead.expectedProfitPercentage;
    dto.expectedWeightedProfit = lead.expectedWeightedProfit;
    dto.profitMode = lead.profitMode;
    dto.profitNotes = lead.profitNotes;
  }

  return dto;
}

export function toGuestDto(guest: Guest) {
  return {
    id: guest.id,
    weddingId: guest.weddingId,
    name: guest.name,
    email: guest.email,
    phone: guest.phone,
    familySize: guest.familySize,
    rsvpStatus: guest.rsvpStatus,
    dietaryPreferences: guest.dietaryPreferences,
    notes: guest.notes,
    createdAt: isoDate(guest.createdAt),
  };
}

export function toVendorDto(vendor: Vendor) {
  return {
    id: vendor.id,
    name: vendor.name,
    category: vendor.category,
    contactPerson: vendor.contactPerson,
    phone: vendor.phone,
    email: vendor.email,
    address: vendor.address,
    status: vendor.status,
    notes: vendor.notes,
    reliabilityNotes: vendor.reliabilityNotes,
    createdAt: isoDate(vendor.createdAt),
  };
}

export function toTaskDto(task: Task) {
  return {
    id: task.id,
    weddingId: task.weddingId,
    eventId: task.eventId,
    title: task.title,
    description: task.description,
    assignedTo: task.assignedTo,
    dueDate: task.dueDate,
    priority: task.priority,
    status: task.status,
    createdAt: isoDate(task.createdAt),
  };
}

export function toWeddingDto(wedding: Wedding) {
  return {
    id: wedding.id,
    title: wedding.title,
    groomName: wedding.groomName,
    brideName: wedding.brideName,
    startDate: wedding.startDate,
    endDate: wedding.endDate,
    venue: wedding.venue,
    totalGuests: wedding.totalGuests,
    status: wedding.status,
    plannerId: wedding.plannerId,
    clientId: wedding.clientId,
    clientPreference: wedding.clientPreference,
    communicationPreference: wedding.communicationPreference,
    decisionMaker: wedding.decisionMaker,
    importantNotes: wedding.importantNotes,
    riskNotes: wedding.riskNotes,
    createdAt: isoDate(wedding.createdAt),
  };
}

export function toFileDto(file: File) {
  return {
    id: file.id,
    weddingId: file.weddingId,
    eventId: file.eventId,
    vendorId: file.vendorId,
    fileName: file.fileName,
    fileType: file.fileType,
    fileUrl: file.fileUrl,
    fileSize: file.fileSize,
    uploadedBy: file.uploadedBy,
    category: file.category,
    createdAt: isoDate(file.createdAt),
  };
}
