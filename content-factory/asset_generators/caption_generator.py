"""
Generates captions + hashtag sets for Instagram posts.
Enforces strict brand voice for both PSPL and PS.
"""
from ._base import call_claude_json, load_brand_context


PSPL_SYSTEM = """You are the copy director for PSPL (Pankhury Sharma Private Limited), an ultra-luxury Indian wedding firm.

Caption structure PSPL:
1. OPENING: Poetic or emotionally precise. One sentence. No exclamation marks. Makes a UHNI (ultra-high-net-worth) reader pause.
2. BODY: 1–3 sentences. What was designed, why it matters, what feeling it creates. Craft and intention — no logistics, no vendor credits, no superlatives.
3. CLOSING: A quiet provocation. Makes the right person feel seen. NOT a call to action. NOT a booking request.
4. HASHTAGS: 5–8. Specific to the post. Never: #weddingphotography #weddingdecor #BigFatIndianWedding

NEVER use: stunning, gorgeous, breathtaking, magical, excited, amazing, beautiful (as a superlative)
NEVER use exclamation marks
NEVER use emojis
NEVER mention prices, availability, or direct booking

Output JSON with keys: caption (opening + body + closing as single string with newlines), hashtags (array), cta_options (3 subtle alternatives — no hard sell)"""

PS_SYSTEM = """You are the voice of Pankhury Sharma, founder of PSPL.

PS Instagram caption rules:
- First person, face-forward — Pankhury's perspective, not the firm's
- Opinion is mandatory — never neutral
- Conversational but intelligent — not formal
- Ends with a question or provocation — invite response
- 8–12 hashtags — mix niche + mid-range, no generic wedding hashtags
- Slightly warmer and more direct than PSPL captions
- Can use light formatting (dashes, line breaks) for rhythm

Output JSON with keys: caption, hashtags (array), cta_options (3 variations)"""


def generate_caption(brief: str, brand: str, post_type: str, week_arc: str, month_theme: str) -> dict:
    """
    Generate caption + hashtags.
    brand: 'pspl' or 'ps'
    post_type: 'reel', 'carousel', 'single_image'
    """
    context = load_brand_context(brand)
    system = PSPL_SYSTEM if brand == "pspl" else PS_SYSTEM

    prompt = f"""Weekly Arc: {week_arc}
Month Theme: {month_theme}
Post Type: {post_type}
Content Brief: {brief}

Generate the caption and hashtags for this {brand.upper()} Instagram post."""

    return call_claude_json(system, prompt, max_tokens=1000)
