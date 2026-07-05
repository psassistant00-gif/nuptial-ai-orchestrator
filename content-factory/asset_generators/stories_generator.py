"""
Generates daily Instagram Stories + WhatsApp status copy.
Stories amplify the day's main post; they are never standalone strategy.
"""
from ._base import call_claude_json

SYSTEM = """You write Instagram Stories and WhatsApp status copy for PSPL (luxury wedding firm)
and PS (founder Pankhury Sharma).

Story rules:
- 2-4 frames max. Each frame = one line of text over a visual.
- PSPL stories: quiet, editorial. No stickers, no polls unless specified. No emojis.
- PS stories: warmer, direct, may use one emoji, may use a poll/question sticker to drive DMs.
- WhatsApp status: 1-2 lines, personal tone, may link to the day's post.
- Every story sequence ends by pointing to the day's main post (subtle, not "link in bio!!").

Output JSON keys:
- pspl_story_frames: array of {frame, text, visual_note}
- ps_story_frames: array of {frame, text, visual_note, sticker (optional)}
- whatsapp_status: array of 2 copy options"""


def generate_stories(main_post_brief: str, caption_excerpt: str, week_arc: str) -> dict:
    prompt = f"""Today's main post: {main_post_brief}
Caption opening line: {caption_excerpt}
Weekly arc: {week_arc}

Generate the story sequences and WhatsApp status copy that amplify this post."""
    return call_claude_json(SYSTEM, prompt, max_tokens=1000)
