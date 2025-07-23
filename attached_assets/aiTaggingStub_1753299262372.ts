
export function classifyScreenshot(contentText: string): string {
  const lowered = contentText.toLowerCase();
  if (lowered.includes("budget") || lowered.includes("payment")) return "red_flag";
  if (lowered.includes("guest") || lowered.includes("rsvp")) return "moderate";
  return "clean";
}
