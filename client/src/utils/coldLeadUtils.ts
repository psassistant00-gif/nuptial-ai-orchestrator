import type { Lead } from "@shared/schema";

export interface ColdLead extends Lead {
  daysSinceLastUpdate: number;
  reason: string;
  priority: 'high' | 'medium' | 'low';
}

export function detectColdLeads(leads: Lead[]): ColdLead[] {
  const now = new Date();
  
  return leads
    .map(lead => {
      const lastUpdate = new Date(lead.createdAt); // Use createdAt since updatedAt might not exist
      const daysSinceUpdate = Math.floor((now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24));
      
      let reason = '';
      let priority: 'high' | 'medium' | 'low' = 'low';
      let isCold = false;

      // High priority cold leads
      const probability = Number(lead.probability) || 0;
      if (lead.currentStage === "Proposal Sent" && daysSinceUpdate > 5 && probability < 0.5) {
        reason = `Proposal sent ${daysSinceUpdate} days ago with low win probability (${Math.round(probability * 100)}%)`;
        priority = 'high';
        isCold = true;
      }
      // Medium priority cold leads
      else if (lead.currentStage === "Call Booked" && daysSinceUpdate > 3) {
        reason = `Call scheduled ${daysSinceUpdate} days ago with no follow-up`;
        priority = 'medium';
        isCold = true;
      }
      else if (lead.currentStage === "Follow-Up" && daysSinceUpdate > 7) {
        reason = `In follow-up stage for ${daysSinceUpdate} days without progress`;
        priority = 'medium';
        isCold = true;
      }
      // Low priority cold leads
      else if (lead.currentStage === "New" && daysSinceUpdate > 10) {
        reason = `New lead created ${daysSinceUpdate} days ago with no action`;
        priority = 'low';
        isCold = true;
      }

      if (isCold) {
        return {
          ...lead,
          daysSinceLastUpdate: daysSinceUpdate,
          reason,
          priority
        } as ColdLead;
      }
      return null;
    })
    .filter((lead): lead is ColdLead => lead !== null)
    .sort((a, b) => {
      // Sort by priority, then by days since update
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return b.daysSinceLastUpdate - a.daysSinceLastUpdate;
    });
}

export function generateColdLeadSuggestions(coldLead: ColdLead): string[] {
  const suggestions: string[] = [];
  
  switch (coldLead.currentStage) {
    case "Proposal Sent":
      suggestions.push("Send follow-up email asking for feedback on proposal");
      suggestions.push("Schedule a call to discuss any concerns");
      suggestions.push("Consider offering a limited-time discount");
      if (coldLead.daysSinceLastUpdate > 14) {
        suggestions.push("Move to 'Lost' stage if no response");
      }
      break;
      
    case "Call Booked":
      suggestions.push("Send calendar reminder with agenda");
      suggestions.push("Confirm availability and reschedule if needed");
      suggestions.push("Prepare personalized presentation materials");
      break;
      
    case "Follow-Up":
      suggestions.push("Send personalized check-in message");
      suggestions.push("Share recent portfolio or testimonials");
      suggestions.push("Offer virtual venue tour or consultation");
      break;
      
    case "New":
      suggestions.push("Send welcome email with portfolio");
      suggestions.push("Schedule initial consultation call");
      suggestions.push("Share relevant wedding planning checklist");
      break;
  }
  
  return suggestions;
}

export function getColdLeadAlertColor(priority: 'high' | 'medium' | 'low'): string {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'medium':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'low':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}