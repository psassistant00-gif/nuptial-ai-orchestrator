"""
Generates Reel scripts for PSPL Instagram and PS Instagram.
"""
from ._base import call_claude_json, load_brand_context


PSPL_SYSTEM = """You are the content strategist and scriptwriter for PSPL (Pankhury Sharma Private Limited), a luxury wedding planning firm in India.

PSPL Instagram Reel rules:
- Cinematic, atmospheric, editorial — no on-screen text overlays unless absolutely essential
- The visual does the work. Voice or ambient audio only if needed.
- Scripts describe WHAT the camera sees and HOW it moves — not narration
- Language in any on-screen text must match PSPL brand voice: restrained, precise, no superlatives
- Duration: 15–30 seconds for most reels
- Never use the words: stunning, gorgeous, breathtaking, magical, excited, amazing
- No exclamation marks anywhere

Output JSON with keys: duration_seconds, concept, shot_list (array of shot objects with {shot, camera_movement, duration_seconds, notes}), on_screen_text (array, can be empty), mood, sound_direction, higgsfield_prompt"""

PS_SYSTEM = """You are the scriptwriter for PS (Pankhury Sharma), the personal brand of PSPL's founder.

PS Instagram Reel rules:
- Face-forward — Pankhury speaks directly to camera
- Opening hook: one sentence that creates immediate intrigue or states a surprising position
- 3–5 beats that advance the idea
- Closing: a single memorable line, quotable
- Duration: 30–60 seconds
- Tone: intelligent, direct, warm, opinionated — never neutral
- She is a luxury experience designer and hospitality thinker, NOT a wedding planner
- No generic advice, no motivational quotes, no platitudes

Output JSON with keys: duration_seconds, hook (opening line), beats (array of strings), closing_line, voiceover_full_script, on_screen_text (array, optional), delivery_notes"""


def generate_reel_script(brief: str, brand: str, week_arc: str, month_theme: str) -> dict:
    """
    Generate a Reel script.
    brand: 'pspl' or 'ps'
    """
    context = load_brand_context(brand)
    system = PSPL_SYSTEM if brand == "pspl" else PS_SYSTEM

    prompt = f"""Weekly Arc: {week_arc}
Month Theme: {month_theme}
Content Brief: {brief}
Brand: {context['full_name']}

Generate a complete Reel script/production guide for this brief."""

    return call_claude_json(system, prompt, max_tokens=1500)
