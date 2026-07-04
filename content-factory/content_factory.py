"""
PSPL Content Factory — Main Orchestrator
=========================================
Reads today's calendar row → generates all platform assets → writes output package.

Usage:
    python content_factory.py                    # Run for today
    python content_factory.py --date 2026-06-09  # Run for specific date
    python content_factory.py --week "Week 2"    # Run for full week
    python content_factory.py --preview          # Preview today's brief without generating
    python content_factory.py --platform pspl_instagram  # Single platform only
"""

import argparse
import json
import logging
import os
import sys
from datetime import date, datetime
from pathlib import Path

from calendar_reader import DayBrief, get_today_brief, get_week_briefs
from agent_permissions import execute, PermissionLevel
from asset_generators import (
    generate_caption,
    generate_carousel,
    generate_higgsfield_brief,
    generate_linkedin_post,
    generate_pinterest_batch,
    generate_pr_asset,
    generate_reel_script,
)
from canva_manager import create_instagram_assets, create_pinterest_pins

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

OUTPUT_ROOT = Path(__file__).parent / "output"


# ---------------------------------------------------------------------------
# Post type detection
# ---------------------------------------------------------------------------

REEL_KEYWORDS = ["reel", "video", "cinematic", "15-second", "30-second", "bts", "watch"]
CAROUSEL_KEYWORDS = ["carousel", "series", "swipe", "slides", "4 images", "multi"]


def detect_post_type(brief: str) -> str:
    lower = brief.lower()
    if any(k in lower for k in REEL_KEYWORDS):
        return "reel"
    if any(k in lower for k in CAROUSEL_KEYWORDS):
        return "carousel"
    return "single_image"


# ---------------------------------------------------------------------------
# Asset generation per platform
# ---------------------------------------------------------------------------

def process_pspl_instagram(brief: str, day: DayBrief) -> dict:
    logger.info(f"  Generating PSPL Instagram assets...")
    post_type = detect_post_type(brief)
    result = {"brief": brief, "type": post_type}

    if post_type == "reel":
        result["reel_script"] = execute("content.generate_reel_script",
            lambda: generate_reel_script(brief, "pspl", day.weekly_arc, day.month_theme))
        result["caption"] = execute("content.generate_caption",
            lambda: generate_caption(brief, "pspl", "reel", day.weekly_arc, day.month_theme))
        result["higgsfield"] = execute("content.generate_reel_script",
            lambda: generate_higgsfield_brief(brief, result["reel_script"].get("concept", brief)))
        result["canva"] = execute("content.create_canva_asset",
            lambda: create_instagram_assets("pspl", "reel_cover",
                {"on_screen_text": result["reel_script"].get("on_screen_text", []), "date": str(day.date)}))
    elif post_type == "carousel":
        result["carousel"] = execute("content.generate_caption",
            lambda: generate_carousel(brief, "pspl", day.weekly_arc, day.month_theme))
        result["caption"] = execute("content.generate_caption",
            lambda: generate_caption(brief, "pspl", "carousel", day.weekly_arc, day.month_theme))
        result["canva"] = execute("content.create_canva_asset",
            lambda: create_instagram_assets("pspl", "carousel", {**result["carousel"], "date": str(day.date)}))
    else:
        result["caption"] = execute("content.generate_caption",
            lambda: generate_caption(brief, "pspl", "single_image", day.weekly_arc, day.month_theme))
        result["canva"] = execute("content.create_canva_asset",
            lambda: create_instagram_assets("pspl", "single", {**result["caption"], "date": str(day.date)}))

    execute("content.auto_save_draft", lambda: None)  # audit marker
    return result


def process_ps_instagram(brief: str, day: DayBrief) -> dict:
    logger.info(f"  Generating PS Instagram assets...")
    post_type = detect_post_type(brief)
    result = {"brief": brief, "type": post_type}

    if post_type == "reel":
        result["reel_script"] = generate_reel_script(brief, "ps", day.weekly_arc, day.month_theme)
        result["caption"] = generate_caption(brief, "ps", "reel", day.weekly_arc, day.month_theme)
    else:
        result["carousel"] = generate_carousel(brief, "ps", day.weekly_arc, day.month_theme)
        result["caption"] = generate_caption(brief, "ps", post_type, day.weekly_arc, day.month_theme)
        result["canva"] = create_instagram_assets("ps", post_type, {**result.get("carousel", {}), "date": str(day.date)})

    return result


def process_ps_linkedin(brief: str, day: DayBrief) -> dict:
    logger.info(f"  Generating PS LinkedIn assets...")
    return {
        "brief": brief,
        "post": generate_linkedin_post(brief, day.weekly_arc, day.month_theme),
    }


def process_pinterest(brief: str, day: DayBrief) -> dict:
    logger.info(f"  Generating Pinterest pin batch...")
    board_match = None
    if "Board:" in brief:
        board_match = brief.split("Board:")[-1].strip().rstrip(".")
    batch = generate_pinterest_batch(brief, batch_size=2)
    if board_match:
        batch["board_name"] = board_match
    visuals = create_pinterest_pins(batch.get("pins", []))
    return {"brief": brief, "batch": batch, "canva_assets": visuals}


def process_pr(brief: str, day: DayBrief) -> dict:
    logger.info(f"  Generating PR asset...")
    brief_lower = brief.lower()
    if "draft pitch" in brief_lower or "pitch email" in brief_lower:
        action = "draft_pitch"
    elif "research" in brief_lower or "identify contact" in brief_lower:
        action = "research"
    elif "follow up" in brief_lower:
        action = "follow_up"
    elif "analytics" in brief_lower:
        action = "analytics_review"
    else:
        action = "draft_pitch"
    return {"brief": brief, "asset": generate_pr_asset(brief, action)}


# ---------------------------------------------------------------------------
# Publishing package builder
# ---------------------------------------------------------------------------

def build_publishing_package(assets: dict, day: DayBrief) -> dict:
    package = {"instagram_posts": [], "linkedin_posts": [], "pinterest_pins": []}

    POSTING_TIMES = {
        "pspl_instagram": "07:30",
        "ps_instagram": "18:00",
        "ps_linkedin": "08:00",
        "pinterest": "20:00",
    }

    if "pspl_instagram" in assets:
        a = assets["pspl_instagram"]
        caption_data = a.get("caption", {})
        package["instagram_posts"].append({
            "platform": "Instagram",
            "account": "@psplweddings",
            "post_type": a.get("type", "single_image"),
            "caption": caption_data.get("caption", ""),
            "hashtags_string": " ".join(caption_data.get("hashtags", [])),
            "media_files_needed": [f"pspl_instagram_{a.get('type', 'post')}_visual"],
            "suggested_post_time": POSTING_TIMES["pspl_instagram"],
            "buffer_ready": False,
        })

    if "ps_instagram" in assets:
        a = assets["ps_instagram"]
        caption_data = a.get("caption", {})
        package["instagram_posts"].append({
            "platform": "Instagram",
            "account": "@pankhurysharmapvtltd",
            "post_type": a.get("type", "single_image"),
            "caption": caption_data.get("caption", ""),
            "hashtags_string": " ".join(caption_data.get("hashtags", [])),
            "media_files_needed": [f"ps_instagram_{a.get('type', 'post')}_visual"],
            "suggested_post_time": POSTING_TIMES["ps_instagram"],
            "buffer_ready": False,
        })

    if "ps_linkedin" in assets:
        a = assets["ps_linkedin"]
        post = a.get("post", {})
        package["linkedin_posts"].append({
            "platform": "LinkedIn",
            "account": "Pankhury Sharma",
            "post_type": "text",
            "caption": post.get("full_post", ""),
            "hashtags_string": "",
            "media_files_needed": [],
            "suggested_post_time": POSTING_TIMES["ps_linkedin"],
            "buffer_ready": False,
        })

    if "pinterest" in assets:
        a = assets["pinterest"]
        for pin in a.get("batch", {}).get("pins", []):
            package["pinterest_pins"].append({
                "platform": "Pinterest",
                "account": "PSPL Weddings",
                "board": a["batch"].get("board_name", ""),
                "title": pin.get("title", ""),
                "description": pin.get("description", ""),
                "keywords": pin.get("keywords", []),
                "media_files_needed": ["pinterest_pin_visual"],
                "suggested_post_time": POSTING_TIMES["pinterest"],
                "buffer_ready": False,
            })

    return package


# ---------------------------------------------------------------------------
# Output writer
# ---------------------------------------------------------------------------

def write_output(day: DayBrief, assets: dict, publishing_package: dict):
    date_str = str(day.date)
    day_dir = OUTPUT_ROOT / date_str
    day_dir.mkdir(parents=True, exist_ok=True)

    # Create subdirectories
    for folder in ["PSPL_Instagram", "PS_Instagram", "PS_LinkedIn", "Pinterest", "PR", "Production", "Stories"]:
        (day_dir / folder).mkdir(exist_ok=True)

    # Write individual platform assets
    platform_folder_map = {
        "pspl_instagram": "PSPL_Instagram",
        "ps_instagram": "PS_Instagram",
        "ps_linkedin": "PS_LinkedIn",
        "pinterest": "Pinterest",
        "pr": "PR",
        "stories": "Stories",
    }

    for platform, folder in platform_folder_map.items():
        if platform in assets:
            asset_path = day_dir / folder / "assets.json"
            asset_path.write_text(json.dumps(assets[platform], indent=2, ensure_ascii=False))

    # Write production briefs (Higgsfield + Canva)
    production = {}
    for platform, data in assets.items():
        if "higgsfield" in data:
            production[f"{platform}_higgsfield"] = data["higgsfield"]
        if "canva" in data:
            production[f"{platform}_canva"] = data["canva"]
    if production:
        (day_dir / "Production" / "production_briefs.json").write_text(
            json.dumps(production, indent=2, ensure_ascii=False)
        )

    # Write publishing package
    (day_dir / "publishing_package.json").write_text(
        json.dumps(publishing_package, indent=2, ensure_ascii=False)
    )

    # Write human-readable daily brief
    summary_lines = [
        f"# PSPL Content Package — {date_str}",
        f"**Week:** {day.week}  |  **Theme:** {day.month_theme}  |  **Arc:** {day.weekly_arc}",
        f"**Active Platforms:** {', '.join(day.active_platforms)}",
        "",
    ]

    if "pspl_instagram" in assets:
        a = assets["pspl_instagram"]
        summary_lines += [
            "## PSPL Instagram",
            f"**Type:** {a.get('type', 'post')}",
            f"**Brief:** {a.get('brief', '')}",
        ]
        if "caption" in a:
            summary_lines.append(f"\n**Caption:**\n{a['caption'].get('caption', '')}")
            summary_lines.append(f"\n**Hashtags:** {' '.join(a['caption'].get('hashtags', []))}")
        if "reel_script" in a:
            rs = a["reel_script"]
            summary_lines.append(f"\n**Reel Hook:** {rs.get('hook', rs.get('concept', ''))}")
        summary_lines.append("")

    if "ps_linkedin" in assets:
        post = assets["ps_linkedin"].get("post", {})
        summary_lines += [
            "## PS LinkedIn",
            f"**Hook:** {post.get('hook', '')}",
            f"\n{post.get('full_post', '')}",
            "",
        ]

    if "pr" in assets:
        pr = assets["pr"].get("asset", {})
        summary_lines += [
            "## PR",
            f"**Action:** {pr.get('action_type', '')}",
            f"**Target:** {pr.get('target_publication', '')}",
        ]
        if pr.get("subject_line"):
            summary_lines.append(f"**Subject:** {pr['subject_line']}")
        summary_lines.append("")

    (day_dir / "DAILY_BRIEF.md").write_text("\n".join(summary_lines), encoding="utf-8")

    logger.info(f"Output written to: {day_dir}")
    return day_dir


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def run_for_day(day: DayBrief, platforms: list[str] | None = None) -> Path:
    logger.info(f"Running Content Factory for {day.date} — {day.weekly_arc}")
    logger.info(f"Active platforms: {day.active_platforms}")

    assets = {}
    target_platforms = platforms or day.active_platforms

    if "pspl_instagram" in target_platforms and day.pspl_instagram:
        assets["pspl_instagram"] = process_pspl_instagram(day.pspl_instagram, day)

    if "ps_instagram" in target_platforms and day.ps_instagram:
        assets["ps_instagram"] = process_ps_instagram(day.ps_instagram, day)

    if "ps_linkedin" in target_platforms and day.ps_linkedin:
        assets["ps_linkedin"] = process_ps_linkedin(day.ps_linkedin, day)

    if "pinterest" in target_platforms and day.pinterest:
        assets["pinterest"] = process_pinterest(day.pinterest, day)

    if "pr" in target_platforms and day.pr_action:
        assets["pr"] = process_pr(day.pr_action, day)

    # Stories amplify the day's main post (PSPL IG takes priority as the anchor)
    anchor = assets.get("pspl_instagram") or assets.get("ps_instagram")
    if anchor:
        from asset_generators import generate_stories
        caption_line = (anchor.get("caption", {}).get("caption", "") or "").split("\n")[0]
        assets["stories"] = execute("content.generate_caption",
            lambda: generate_stories(anchor.get("brief", ""), caption_line, day.weekly_arc))

    publishing_package = build_publishing_package(assets, day)
    output_dir = write_output(day, assets, publishing_package)
    logger.info(f"Content Factory complete. {len(assets)} platform packages generated.")
    return output_dir


def main():
    parser = argparse.ArgumentParser(description="PSPL Content Factory")
    parser.add_argument("--date", help="Target date YYYY-MM-DD (default: today)")
    parser.add_argument("--week", help="Run for full week (e.g. 'Week 2')")
    parser.add_argument("--platform", help="Single platform: pspl_instagram|ps_instagram|ps_linkedin|pinterest|pr")
    parser.add_argument("--preview", action="store_true", help="Preview brief without generating assets")
    args = parser.parse_args()

    if args.week:
        days = get_week_briefs(args.week)
        if not days:
            logger.error(f"No calendar rows found for week: {args.week}")
            sys.exit(1)
        for day in days:
            if day.active_platforms:
                run_for_day(day)
        return

    target_date = date.fromisoformat(args.date) if args.date else date.today()
    day = get_today_brief(target_date)

    if not day:
        logger.error(f"No calendar entry found for {target_date}")
        sys.exit(1)

    if args.preview:
        print(json.dumps({
            "date": str(day.date),
            "week": day.week,
            "month_theme": day.month_theme,
            "weekly_arc": day.weekly_arc,
            "active_platforms": day.active_platforms,
            "pspl_instagram": day.pspl_instagram,
            "ps_instagram": day.ps_instagram,
            "ps_linkedin": day.ps_linkedin,
            "pinterest": day.pinterest,
            "pr_action": day.pr_action,
        }, indent=2))
        return

    platforms = [args.platform] if args.platform else None
    output_dir = run_for_day(day, platforms)
    print(f"\nOutput: {output_dir}")


if __name__ == "__main__":
    main()
