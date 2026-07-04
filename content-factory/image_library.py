"""
PSPL archive image library — tags wedding imagery so the factory can
auto-match photos to generated captions.

Index lives at image_library/index.json. Images stay in Google Drive;
the index stores Drive file IDs + tags, not the files themselves.

Usage:
    python image_library.py add --drive-id XXX --wedding "ayushi-shronit" \
        --tags mandap,minimal,golden-hour --pillar "Design Intelligence"
    python image_library.py match --tags mandap,minimal
    python image_library.py list
"""
import argparse
import json
from pathlib import Path

INDEX = Path(__file__).parent / "image_library" / "index.json"

# Tag vocabulary — keep tags from this list so matching stays reliable
TAG_VOCAB = {
    "subject": ["mandap", "tablescape", "florals", "lighting", "couple", "venue-wide",
                "detail-macro", "invitation", "food", "entrance", "stage", "founder",
                "team-bts", "guests", "lehenga", "jewellery"],
    "mood": ["minimal", "opulent", "golden-hour", "candlelight", "daylight",
             "night", "architectural", "intimate", "grand"],
    "pillar": ["Luxury Wedding Story", "Design Intelligence", "Emotional Architecture",
               "Hospitality", "BTS / Process", "Wedding Psychology",
               "Cultural Intelligence", "Vendor Insights"],
    "usage": ["cleared-for-social", "client-approval-needed", "internal-only"],
}


def _load() -> list[dict]:
    if INDEX.exists():
        return json.loads(INDEX.read_text())
    return []


def _save(items: list[dict]):
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    INDEX.write_text(json.dumps(items, indent=2, ensure_ascii=False))


def add_image(drive_id: str, wedding: str, tags: list[str], pillar: str = "",
              usage: str = "client-approval-needed", notes: str = "") -> dict:
    items = _load()
    record = {"drive_id": drive_id, "wedding": wedding, "tags": tags,
              "pillar": pillar, "usage": usage, "notes": notes,
              "times_used": 0}
    items.append(record)
    _save(items)
    return record


def match(tags: list[str], pillar: str = "", require_cleared: bool = True,
          limit: int = 5) -> list[dict]:
    """Score images by tag overlap; prefer least-recently-used, cleared imagery."""
    items = _load()
    scored = []
    for item in items:
        if require_cleared and item.get("usage") != "cleared-for-social":
            continue
        overlap = len(set(tags) & set(item.get("tags", [])))
        if pillar and item.get("pillar") == pillar:
            overlap += 2
        if overlap > 0:
            scored.append((overlap, -item.get("times_used", 0), item))
    scored.sort(key=lambda x: (-x[0], x[1]))
    return [s[2] for s in scored[:limit]]


def mark_used(drive_id: str):
    items = _load()
    for item in items:
        if item["drive_id"] == drive_id:
            item["times_used"] = item.get("times_used", 0) + 1
    _save(items)


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("add")
    a.add_argument("--drive-id", required=True)
    a.add_argument("--wedding", required=True)
    a.add_argument("--tags", required=True, help="comma-separated")
    a.add_argument("--pillar", default="")
    a.add_argument("--usage", default="client-approval-needed")
    m = sub.add_parser("match")
    m.add_argument("--tags", required=True)
    m.add_argument("--pillar", default="")
    sub.add_parser("list")
    args = p.parse_args()

    if args.cmd == "add":
        print(json.dumps(add_image(args.drive_id, args.wedding,
                                   args.tags.split(","), args.pillar, args.usage), indent=2))
    elif args.cmd == "match":
        print(json.dumps(match(args.tags.split(","), args.pillar), indent=2))
    else:
        print(json.dumps(_load(), indent=2))


if __name__ == "__main__":
    main()
