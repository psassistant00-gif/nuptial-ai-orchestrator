
import { supabase } from './supabaseClient';

export async function seedDemoData() {
  const leads = [
    {
      client_name: "Bhavya & Chaitanya",
      event_type: "Sangeet",
      event_date: "2025-12-01",
      budget_estimate: 2500000,
      current_stage: "Proposal Sent",
      probability: 0.8,
      status: "active"
    },
    {
      client_name: "Simran & Aman",
      event_type: "Haldi",
      event_date: "2025-11-25",
      budget_estimate: 1800000,
      current_stage: "Follow-Up",
      probability: 0.5,
      status: "active"
    }
  ];

  const { data, error } = await supabase.from('leads_pipeline').insert(leads);
  if (error) console.error("Seeding error:", error);
  else console.log("Demo data seeded:", data);
}
