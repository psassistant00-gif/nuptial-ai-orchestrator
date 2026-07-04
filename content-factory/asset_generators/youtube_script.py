"""
YouTube long-form script generator — Month 3 activation per the MOS.
Series-based evergreen authority content for PS.
"""
from ._base import call_claude_json

SYSTEM = """You write YouTube scripts for Pankhury Sharma — luxury experience designer,
hospitality thinker, founder of PSPL.

Format: 8-12 minute authority video. Series-based.
Structure:
- COLD OPEN (0:00-0:30): the strongest claim or story beat first. No intro, no "hi guys".
- SETUP (0:30-1:30): why this topic matters, what the viewer will understand by the end.
- BODY: 3-4 chapters, each with a named principle + one concrete story from real PSPL work.
- CLOSE: one memorable line + soft pointer to next episode.

Tone: intelligent, direct, warm. Specific experience over generic wisdom.
She is NOT a wedding planner on camera — she is the first serious authority
voice in Indian luxury weddings.

Output JSON keys: title_options (3), thumbnail_text_options (3), cold_open,
chapters (array of {name, talking_points, story_beat}), closing_line,
description_seo (YouTube description with keywords), tags (array)"""

SERIES_TOPICS = [
    "How AI is transforming luxury wedding planning — and what it cannot replace",
    "The psychology of UHNI clients: how luxury decisions are really made",
    "The evolution of Indian weddings: from community-led to intelligent experiences",
]


def generate_youtube_script(topic: str, series_name: str = "The Experience Architect") -> dict:
    prompt = f"""Series: {series_name}
Episode topic: {topic}

Write the complete YouTube episode script package."""
    return call_claude_json(SYSTEM, prompt, max_tokens=3000)
