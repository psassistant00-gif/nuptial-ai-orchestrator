import type { Lead, PnlEntry } from '@shared/schema';
import { detectColdLeads } from './coldLeadUtils';

export interface DailySummaryData {
  date: string;
  totalLeads: number;
  hotLeads: Lead[];
  coldLeads: number;
  pipelineValue: number;
  monthlyPnL: {
    revenue: number;
    expenses: number;
    profit: number;
  };
  topPriorities: string[];
}

export function generateDailySummary(leads: Lead[], pnlEntries: PnlEntry[]): DailySummaryData {
  const today = new Date();
  const coldLeads = detectColdLeads(leads);
  
  // Identify hot leads (high probability, recent activity)
  const hotLeads = leads.filter(lead => {
    const probability = Number(lead.probability) || 0;
    const lastUpdate = new Date(lead.createdAt); // Use createdAt since updatedAt might not exist
    const daysSinceUpdate = Math.floor((today.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24));
    
    return (
      probability >= 0.7 && 
      daysSinceUpdate <= 3 && 
      ['Call Booked', 'Proposal Sent', 'Follow-Up'].includes(lead.currentStage || '')
    );
  });

  // Calculate pipeline value (weighted by probability)
  const pipelineValue = leads
    .filter(lead => lead.status === 'active')
    .reduce((total, lead) => {
      const budget = Number(lead.budgetEstimate) || 0;
      const probability = Number(lead.probability) || 0;
      return total + (budget * probability);
    }, 0);

  // Calculate monthly P&L
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
  const monthlyPnL = pnlEntries
    .filter(entry => {
      const entryDate = new Date(entry.createdAt);
      return entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear;
    })
    .reduce(
      (totals, entry) => ({
        revenue: totals.revenue + (Number(entry.revenue) || 0),
        expenses: totals.expenses + (Number(entry.expenses) || 0),
        profit: totals.profit + (Number(entry.netProfit) || 0),
      }),
      { revenue: 0, expenses: 0, profit: 0 }
    );

  // Generate top priorities
  const topPriorities: string[] = [];
  
  if (hotLeads.length > 0) {
    topPriorities.push(`Follow up with ${hotLeads.length} hot lead${hotLeads.length > 1 ? 's' : ''}`);
  }
  
  if (coldLeads.length > 0) {
    const highPriorityCold = coldLeads.filter(lead => lead.priority === 'high').length;
    if (highPriorityCold > 0) {
      topPriorities.push(`${highPriorityCold} high-priority cold lead${highPriorityCold > 1 ? 's' : ''} need attention`);
    }
  }

  // Check for overdue proposals
  const overdueProposals = leads.filter(lead => {
    const lastUpdate = new Date(lead.createdAt);
    const daysSinceUpdate = Math.floor((today.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24));
    return lead.currentStage === 'Proposal Sent' && daysSinceUpdate > 7;
  });
  
  if (overdueProposals.length > 0) {
    topPriorities.push(`${overdueProposals.length} proposal${overdueProposals.length > 1 ? 's' : ''} overdue for follow-up`);
  }

  // Check for upcoming events
  const upcomingEvents = leads.filter(lead => {
    if (!lead.eventDate) return false;
    const eventDate = new Date(lead.eventDate);
    const daysUntilEvent = Math.floor((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilEvent > 0 && daysUntilEvent <= 30 && lead.status === 'active';
  });

  if (upcomingEvents.length > 0) {
    topPriorities.push(`${upcomingEvents.length} event${upcomingEvents.length > 1 ? 's' : ''} within 30 days`);
  }

  return {
    date: today.toLocaleDateString('en-IN', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }),
    totalLeads: leads.filter(lead => lead.status === 'active').length,
    hotLeads,
    coldLeads: coldLeads.length,
    pipelineValue,
    monthlyPnL,
    topPriorities: topPriorities.slice(0, 5), // Limit to top 5 priorities
  };
}

export function formatWhatsAppSummary(summary: DailySummaryData): string {
  const { date, totalLeads, hotLeads, coldLeads, pipelineValue, monthlyPnL, topPriorities } = summary;
  
  let message = `📝 *Daily PSPL Wedding Planner Summary*\n`;
  message += `📅 ${date}\n\n`;
  
  message += `📊 *Pipeline Overview:*\n`;
  message += `• ${totalLeads} Active Leads\n`;
  message += `• ${hotLeads.length} Hot Leads (₹${Math.round(pipelineValue / 100000)}L forecast)\n`;
  
  if (coldLeads > 0) {
    message += `• ⚠️ ${coldLeads} Cold Lead${coldLeads > 1 ? 's' : ''} Need Attention\n`;
  }
  
  message += `\n💰 *Monthly P&L:*\n`;
  message += `• Revenue: ₹${Math.round(monthlyPnL.revenue / 100000)}L\n`;
  message += `• Expenses: ₹${Math.round(monthlyPnL.expenses / 100000)}L\n`;
  message += `• Net Profit: ₹${Math.round(monthlyPnL.profit / 100000)}L\n`;
  
  if (hotLeads.length > 0) {
    message += `\n🔥 *Hot Leads Today:*\n`;
    hotLeads.slice(0, 3).forEach(lead => {
      const budget = Math.round((Number(lead.budgetEstimate) || 0) / 100000);
      const probability = Math.round((Number(lead.probability) || 0) * 100);
      message += `• ${lead.clientName} - ₹${budget}L (${probability}% win)\n`;
    });
  }
  
  if (topPriorities.length > 0) {
    message += `\n⭐ *Top Priorities:*\n`;
    topPriorities.forEach(priority => {
      message += `• ${priority}\n`;
    });
  }
  
  message += `\n🚀 *Nuptial AI Orchestrator*`;
  
  return message;
}

export function formatTelegramSummary(summary: DailySummaryData): string {
  // Similar to WhatsApp but with Telegram markdown
  const { date, totalLeads, hotLeads, coldLeads, pipelineValue, monthlyPnL, topPriorities } = summary;
  
  let message = `📝 **Daily PSPL Wedding Planner Summary**\n`;
  message += `📅 ${date}\n\n`;
  
  message += `📊 **Pipeline Overview:**\n`;
  message += `• ${totalLeads} Active Leads\n`;
  message += `• ${hotLeads.length} Hot Leads (₹${Math.round(pipelineValue / 100000)}L forecast)\n`;
  
  if (coldLeads > 0) {
    message += `• ⚠️ ${coldLeads} Cold Lead${coldLeads > 1 ? 's' : ''} Need Attention\n`;
  }
  
  message += `\n💰 **Monthly P&L:**\n`;
  message += `• Revenue: ₹${Math.round(monthlyPnL.revenue / 100000)}L\n`;
  message += `• Expenses: ₹${Math.round(monthlyPnL.expenses / 100000)}L\n`;
  message += `• Net Profit: ₹${Math.round(monthlyPnL.profit / 100000)}L\n`;
  
  if (hotLeads.length > 0) {
    message += `\n🔥 **Hot Leads Today:**\n`;
    hotLeads.slice(0, 3).forEach(lead => {
      const budget = Math.round((Number(lead.budgetEstimate) || 0) / 100000);
      const probability = Math.round((Number(lead.probability) || 0) * 100);
      message += `• \`${lead.clientName}\` - ₹${budget}L (${probability}% win)\n`;
    });
  }
  
  if (topPriorities.length > 0) {
    message += `\n⭐ **Top Priorities:**\n`;
    topPriorities.forEach(priority => {
      message += `• ${priority}\n`;
    });
  }
  
  message += `\n🚀 *Nuptial AI Orchestrator*`;
  
  return message;
}