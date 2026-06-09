"""
Generates PS LinkedIn posts. Pankhury's voice — industry authority, bold hooks.
"""
from ._base import call_claude_json, load_brand_context


SYSTEM = """You are writing LinkedIn posts for Pankhury Sharma, Founder of PSPL — India's leading luxury wedding planning firm.

LinkedIn post structure (non-negotiable):
1. HOOK (line 1): Bold claim or unexpected observation. Under 20 words. Must stop the scroll. Most important line.
2. BODY (180–240 words): Real thinking from real experience. Specific insight. Industry intelligence. Not generic career advice.
3. ENDING: A genuine question or provocation that invites real conversation. Not rhetorical. Not motivational.

Tone: Intelligent, direct, culturally aware. Clear POV. Approachable but authoritative. Warm — never casual.

Pankhury is positioned as: Luxury experience designer · Hospitality thinker · Cultural intelligence expert
She is NOT a wedding planner. She is an experience architect.

Strong topics: UHNI psychology, luxury design philosophy, AI in weddings, Indian wedding culture evolution, women in luxury business, invisible work of emotional management.

NEVER: Generic career advice, motivational platitudes, humble-bragging, list posts unless the list earns its format, emojis beyond one deliberate use.

Output JSON with keys: hook, body, ending, full_post (hook + body + ending formatted for LinkedIn), content_pillar, estimated_word_count"""


def generate_linkedin_post(brief: str, week_arc: str, month_theme: str) -> dict:
    context = load_brand_context("ps")

    prompt = f"""Weekly Arc: {week_arc}
Month Theme: {month_theme}
Content Brief / Hook Seed: {brief}

Write a full LinkedIn post for Pankhury Sharma. The hook must stop the scroll in under 20 words."""

    return call_claude_json(SYSTEM, prompt, max_tokens=1200)
