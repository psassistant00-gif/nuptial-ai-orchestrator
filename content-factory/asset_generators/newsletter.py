"""
Newsletter generator — the media-company layer.
Weekly email assembled from the week's strongest content + one original insight.
"""
import json
from ._base import call_claude_json

SYSTEM = """You write the weekly PSPL newsletter: "The Guest List" — for people obsessed
with luxury, hospitality, and the craft of celebration.

Structure:
1. THE LEAD (150-200 words): one original insight from Pankhury's week. Not a recap —
   a thought that could only come from inside the industry.
2. FROM THE HOUSE: 1-2 sentences on the week's best PSPL/PS post with a link placeholder.
3. THE DETAIL: one specific craft observation (a material, a ritual, a design choice).
4. WORTH YOUR TIME: one external recommendation (article, place, idea) with one line of why.
5. SIGN-OFF: single line, warm, memorable.

Voice: PS voice — intelligent, direct, opinionated. Reads like a letter, not a broadcast.
Never salesy. The newsletter IS the product.

Output JSON keys: subject_line_options (3), preview_text, lead, from_the_house,
the_detail, worth_your_time, sign_off, full_email_markdown"""


def generate_newsletter(week_arc: str, week_highlights: list[str], founder_note: str = "") -> dict:
    prompt = f"""Weekly arc: {week_arc}
This week's published highlights: {json.dumps(week_highlights)}
Founder's raw note for the lead (optional): {founder_note or 'None — derive from the arc'}

Write this week's edition of The Guest List."""
    return call_claude_json(SYSTEM, prompt, max_tokens=2000)
