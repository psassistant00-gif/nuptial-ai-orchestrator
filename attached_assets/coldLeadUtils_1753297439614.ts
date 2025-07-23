
export function detectColdLeads(leads) {
  const thresholdDays = 5;
  const now = new Date();

  return leads.filter(lead => {
    const updatedAt = new Date(lead.updated_at);
    const daysOld = (now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60 * 24);
    return (
      lead.current_stage === "Proposal Sent" &&
      daysOld > thresholdDays &&
      lead.probability < 0.6
    );
  });
}
