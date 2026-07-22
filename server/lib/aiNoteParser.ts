export interface ParsedNote {
  detectedNames: string[];
  budgetMentions: { raw: string; lakhs: number }[];
  actionItems: string[];
  followUpDate: string | null;
  riskFlags: string[];
  vendorMentions: string[];
  eventMentions: string[];
  suggestedNextAction: string;
}

export function parseOperationalNote(rawText: string, now: Date): ParsedNote {
  // Budget parsing: "7L", "7 L", "7 lakh", "7 lac", "7.5L"
  const budgetPattern = /(\d+(?:\.\d+)?)\s*(?:L\b|lakh|lac)/gi;
  const budgetMentions: { raw: string; lakhs: number }[] = [];
  let m: RegExpExecArray | null;
  const bp = new RegExp(budgetPattern.source, budgetPattern.flags);
  while ((m = bp.exec(rawText)) !== null) {
    budgetMentions.push({ raw: m[0], lakhs: parseFloat(m[1]) });
  }

  // Name detection: capitalized word pairs (2+ words)
  const namePattern = /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\b/g;
  const detectedNames: string[] = [];
  const np = new RegExp(namePattern.source, namePattern.flags);
  while ((m = np.exec(rawText)) !== null) {
    detectedNames.push(m[1]);
  }

  // Follow-up date parsing
  let followUpDate: string | null = null;
  const addDays = (d: Date, n: number) => {
    const r = new Date(d);
    r.setDate(r.getDate() + n);
    return r.toISOString().split("T")[0];
  };

  if (/\btomorrow\b/i.test(rawText)) {
    followUpDate = addDays(now, 1);
  } else if (/\bnext\s+week\b/i.test(rawText)) {
    followUpDate = addDays(now, 7);
  } else {
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    for (const day of days) {
      if (new RegExp(`\\bnext\\s+${day}\\b`, "i").test(rawText)) {
        const target = days.indexOf(day);
        const d = new Date(now);
        d.setDate(d.getDate() + ((target + 7 - d.getDay()) % 7 || 7));
        followUpDate = d.toISOString().split("T")[0];
        break;
      }
    }
  }

  const sentences = rawText.split(/[.!\n]+/).map((s) => s.trim()).filter(Boolean);

  // Action items
  const actionKeywords = ["follow up", "followup", "call", "vc", "video call", "send proposal", "confirm", "check", "visit"];
  const actionItems = sentences.filter((s) =>
    actionKeywords.some((kw) => s.toLowerCase().includes(kw))
  );

  // Risk flags
  const riskKeywords = ["upset", "issue", "problem", "delay", "not responding", "concerned", "waiting too long"];
  const riskFlags = sentences.filter((s) =>
    riskKeywords.some((kw) => s.toLowerCase().includes(kw))
  );

  // Vendor mentions
  const vendorKeywords = ["caterer", "photographer", "decorator", "florist", "band", "dj", "venue", "hotel", "transport", "makeup"];
  const vendorMentions = sentences.filter((s) =>
    vendorKeywords.some((kw) => s.toLowerCase().includes(kw))
  );

  // Event mentions
  const eventKeywords = ["mehendi", "sangeet", "haldi", "reception", "phera", "engagement", "cocktail", "baraat"];
  const eventMentions: string[] = [];
  for (const kw of eventKeywords) {
    if (rawText.toLowerCase().includes(kw)) eventMentions.push(kw);
  }

  const suggestedNextAction =
    actionItems.length > 0
      ? actionItems[0]
      : riskFlags.length > 0
        ? `Address concern: ${riskFlags[0]}`
        : "Review and follow up with client";

  return {
    detectedNames: Array.from(new Set(detectedNames)),
    budgetMentions,
    actionItems,
    followUpDate,
    riskFlags,
    vendorMentions,
    eventMentions,
    suggestedNextAction,
  };
}
