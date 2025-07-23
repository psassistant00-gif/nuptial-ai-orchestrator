
import { detectColdLeads } from './coldLeadUtils';

export function generateDailySummary(leads, pnlEntries) {
  const hotLeads = leads.filter(l => l.probability > 0.7 && l.current_stage !== 'Won');

  const totalRevenue = pnlEntries.reduce((s, e) => s + (e.revenue || 0), 0);
  const totalExpenses = pnlEntries.reduce((s, e) => s + (e.expenses || 0), 0);
  const net = totalRevenue - totalExpenses;

  return `
📝 *Daily PSPL Summary*
• 🔥 Hot Leads: ${hotLeads.length}
• 💰 Forecasted Revenue: ₹${totalRevenue.toLocaleString()}
• 📉 Net Profit: ₹${net.toLocaleString()}
• 🚨 Cold Leads: ${detectColdLeads(leads).length}
  `.trim();
}
