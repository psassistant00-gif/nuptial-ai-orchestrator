"""
Post history tracker — remembers every published hook/caption so the
factory never repeats itself, and stores performance for the feedback loop.

History lives at output/post_history.jsonl (one JSON record per post).

Usage:
    python post_history.py log --platform ps_linkedin --hook "..." --date 2026-06-16
    python post_history.py check --hook "proposed new hook text"
    python post_history.py perf --id 12 --likes 340 --comments 41 --shares 12
    python post_history.py top --platform ps_linkedin
"""
import argparse
import json
from datetime import date
from difflib import SequenceMatcher
from pathlib import Path

HISTORY = Path(__file__).parent / "output" / "post_history.jsonl"


def _load() -> list[dict]:
    if not HISTORY.exists():
        return []
    return [json.loads(l) for l in HISTORY.read_text().splitlines() if l.strip()]


def _append(record: dict):
    HISTORY.parent.mkdir(parents=True, exist_ok=True)
    with open(HISTORY, "a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")


def _rewrite(records: list[dict]):
    HISTORY.write_text("\n".join(json.dumps(r, ensure_ascii=False) for r in records) + "\n")


def log_post(platform: str, hook: str, post_date: str = "", pillar: str = "") -> dict:
    records = _load()
    record = {"id": len(records) + 1, "platform": platform, "hook": hook,
              "date": post_date or str(date.today()), "pillar": pillar,
              "likes": None, "comments": None, "shares": None, "saves": None}
    _append(record)
    return record


def check_similarity(hook: str, platform: str = "", threshold: float = 0.6) -> list[dict]:
    """Return past posts whose hooks are similar to the proposed one."""
    matches = []
    for r in _load():
        if platform and r["platform"] != platform:
            continue
        ratio = SequenceMatcher(None, hook.lower(), r["hook"].lower()).ratio()
        if ratio >= threshold:
            matches.append({**r, "similarity": round(ratio, 2)})
    return sorted(matches, key=lambda m: -m["similarity"])


def record_performance(post_id: int, **metrics) -> dict:
    records = _load()
    for r in records:
        if r["id"] == post_id:
            r.update({k: v for k, v in metrics.items() if v is not None})
            _rewrite(records)
            return r
    raise ValueError(f"No post with id {post_id}")


def top_performers(platform: str = "", limit: int = 10) -> list[dict]:
    """Rank by engagement — feeds back into future hook generation."""
    scored = []
    for r in _load():
        if platform and r["platform"] != platform:
            continue
        score = sum(r.get(k) or 0 for k in ("likes", "comments", "shares", "saves"))
        if score:
            scored.append({**r, "engagement": score})
    return sorted(scored, key=lambda r: -r["engagement"])[:limit]


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    l = sub.add_parser("log")
    l.add_argument("--platform", required=True)
    l.add_argument("--hook", required=True)
    l.add_argument("--date", default="")
    l.add_argument("--pillar", default="")
    c = sub.add_parser("check")
    c.add_argument("--hook", required=True)
    c.add_argument("--platform", default="")
    pf = sub.add_parser("perf")
    pf.add_argument("--id", type=int, required=True)
    for m in ("likes", "comments", "shares", "saves"):
        pf.add_argument(f"--{m}", type=int)
    t = sub.add_parser("top")
    t.add_argument("--platform", default="")
    args = p.parse_args()

    if args.cmd == "log":
        print(json.dumps(log_post(args.platform, args.hook, args.date, args.pillar), indent=2))
    elif args.cmd == "check":
        matches = check_similarity(args.hook, args.platform)
        print(json.dumps(matches, indent=2) if matches else "No similar past hooks. Safe to use.")
    elif args.cmd == "perf":
        print(json.dumps(record_performance(args.id, likes=args.likes,
              comments=args.comments, shares=args.shares, saves=args.saves), indent=2))
    else:
        print(json.dumps(top_performers(args.platform), indent=2))


if __name__ == "__main__":
    main()
