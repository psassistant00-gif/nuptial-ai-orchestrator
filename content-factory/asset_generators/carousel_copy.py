"""
Generates carousel slide copy for both PSPL and PS Instagram.
"""
from ._base import call_claude_json, load_brand_context


SYSTEM = """You are a luxury content strategist writing Instagram carousel copy.

Carousel rules (applies to both PSPL and PS):
- Slide 1: The hook — bold, single statement. Must earn the swipe.
- Slides 2–N: Each slide = one idea, executed completely. No filler.
- Last slide: The landing — a conclusion or quiet provocation, not a CTA.
- Max 8 words per headline. Body text: 1–2 sentences max per slide.
- PSPL tone: editorial, restrained, luxury magazine
- PS tone: direct, opinionated, founder voice

Output JSON with keys:
- slides: array of {slide_number, headline, body_text (optional), visual_direction}
- total_slides: integer (5–10)
- first_frame_hook: the strongest single line to use as the cover frame text
- suggested_visual_format: string describing the visual treatment"""


def generate_carousel(brief: str, brand: str, week_arc: str, month_theme: str) -> dict:
    context = load_brand_context(brand)

    prompt = f"""Brand: {brand.upper()} ({context['full_name']})
Weekly Arc: {week_arc}
Month Theme: {month_theme}
Content Brief: {brief}

Generate a complete carousel post (5–10 slides). Make the hook earn the swipe."""

    return call_claude_json(SYSTEM, prompt, max_tokens=1500)
