"""
Repurposing engine — one strong asset becomes three.

LinkedIn post  → PS reel script + Pinterest pin + PS IG caption
Reel script    → LinkedIn post + carousel
Carousel       → Pinterest pin batch + LinkedIn post

Usage:
    python repurpose_engine.py --from-linkedin path/to/assets.json
    python repurpose_engine.py --from-reel path/to/assets.json
"""
import argparse
import json
from pathlib import Path

from asset_generators._base import call_claude_json

REPURPOSE_SYSTEM = """You repurpose content across platforms for PS (Pankhury Sharma, founder voice)
and PSPL (luxury wedding firm, editorial voice).

Rules:
- Never copy-paste. Each platform gets a native rewrite of the same core idea.
- PS reels: hook to camera + 3-5 beats + quotable closing line.
- PS IG captions: conversational, opinionated, ends with a question, 8-12 hashtags.
- LinkedIn: hook <20 words + 180-240 word body + genuine question.
- Pinterest: SEO title (40-100 chars) + description (150-500 chars) + keywords.
- Keep the strongest line of the source verbatim — it's the through-line."""


def repurpose_linkedin(post: dict) -> dict:
    prompt = f"""Source LinkedIn post:
HOOK: {post.get('hook', '')}
BODY: {post.get('body', '')}

Repurpose into: (1) a PS Instagram reel script, (2) a PS Instagram caption,
(3) one Pinterest pin.
Output JSON keys: reel_script {{hook, beats, closing_line}}, ig_caption {{caption, hashtags}}, pinterest_pin {{title, description, keywords}}"""
    return call_claude_json(REPURPOSE_SYSTEM, prompt, max_tokens=1500)


def repurpose_reel(reel: dict) -> dict:
    prompt = f"""Source reel script:
HOOK: {reel.get('hook', reel.get('concept', ''))}
BEATS: {json.dumps(reel.get('beats', reel.get('shot_list', [])))}
CLOSING: {reel.get('closing_line', '')}

Repurpose into: (1) a full LinkedIn post, (2) a 5-7 slide carousel.
Output JSON keys: linkedin_post {{hook, body, ending, full_post}}, carousel {{slides: [{{slide_number, headline, body_text}}]}}"""
    return call_claude_json(REPURPOSE_SYSTEM, prompt, max_tokens=2000)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--from-linkedin", help="path to PS_LinkedIn/assets.json")
    p.add_argument("--from-reel", help="path to assets.json containing reel_script")
    args = p.parse_args()

    if args.from_linkedin:
        data = json.loads(Path(args.from_linkedin).read_text())
        result = repurpose_linkedin(data.get("post", data))
    elif args.from_reel:
        data = json.loads(Path(args.from_reel).read_text())
        result = repurpose_reel(data.get("reel_script", data))
    else:
        p.error("Provide --from-linkedin or --from-reel")
        return

    out = Path(args.from_linkedin or args.from_reel).parent / "repurposed.json"
    out.write_text(json.dumps(result, indent=2, ensure_ascii=False))
    print(f"Repurposed assets written to {out}")


if __name__ == "__main__":
    main()
