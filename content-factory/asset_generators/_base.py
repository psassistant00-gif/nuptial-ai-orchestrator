"""
Shared Claude API client and base generation utilities.
All generators call Claude claude-opus-4-8 (most capable) via the Anthropic SDK.
"""
import json
import os
from pathlib import Path
import anthropic

_client: anthropic.Anthropic | None = None

BRAND_CONTEXT_DIR = Path(__file__).parent.parent / "brand_context"


def get_client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        _client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
    return _client


def load_brand_context(brand: str) -> dict:
    """Load brand voice JSON. brand is 'pspl' or 'ps'."""
    path = BRAND_CONTEXT_DIR / f"{brand}_voice.json"
    return json.loads(path.read_text())


def call_claude(system_prompt: str, user_prompt: str, max_tokens: int = 2048) -> str:
    client = get_client()
    response = client.messages.create(
        model="claude-opus-4-8",
        max_tokens=max_tokens,
        messages=[{"role": "user", "content": user_prompt}],
        system=system_prompt,
    )
    return response.content[0].text.strip()


def call_claude_json(system_prompt: str, user_prompt: str, max_tokens: int = 2048) -> dict:
    """Call Claude and parse the JSON response."""
    raw = call_claude(system_prompt, user_prompt + "\n\nRespond with ONLY valid JSON. No markdown fences.", max_tokens)
    # Strip any accidental markdown fences
    raw = raw.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())
