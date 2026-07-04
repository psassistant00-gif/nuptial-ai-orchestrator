"""
PSPL Proprietary Data Moat — structured collection of wedding operational data.

This is the asset no competitor can replicate: 8+ years of UHNI wedding
intelligence. Every completed wedding gets a debrief record. The dataset feeds:
  - "State of Indian Luxury Weddings" annual report
  - Nuptial AI training patterns
  - Speaking/PR authority (numbers, not opinions)
  - Agent workflows

Records live at data_moat/weddings.jsonl. PII-minimised by design: no guest
names, no client identity beyond an internal code.

Usage:
    python data_moat.py new --code W2026-014          # prints blank debrief template
    python data_moat.py add path/to/filled_debrief.json
    python data_moat.py stats                         # aggregate insights so far
"""
import argparse
import json
from pathlib import Path

STORE = Path(__file__).parent / "data_moat" / "weddings.jsonl"

DEBRIEF_TEMPLATE = {
    "wedding_code": "",                 # internal only, e.g. W2026-014
    "year": None,
    "city_venue_type": "",              # e.g. "Udaipur palace", "Delhi farmhouse"
    "guest_count_band": "",             # <150 / 150-300 / 300-600 / 600+
    "events_count": None,
    "duration_days": None,
    "budget_band": "",                  # bands, never exact figures
    "design": {
        "brief_in_one_line": "",
        "what_we_removed": "",          # the restraint decision — PSPL signature data
        "hardest_design_conversation": "",
        "element_guests_responded_to_most": "",
    },
    "operations": {
        "what_almost_went_wrong": "",
        "when_it_almost_went_wrong": "",   # e.g. "T-48h", "day-of morning"
        "vendor_categories_that_underperformed": [],
        "vendor_categories_that_overdelivered": [],
        "timeline_lesson": "",
    },
    "client_psychology": {
        "what_family_debated_longest": "",
        "decision_maker_dynamics": "",     # e.g. "bride-led, father funded, mother vetoed decor"
        "what_client_worried_about_most": "",
        "what_actually_mattered_at_the_end": "",
    },
    "emotional_architecture": {
        "moment_people_still_mention": "",
        "moment_that_flopped": "",
        "guest_behavior_observation": "",
    },
    "quotable": "",                     # one line from client/guest worth keeping (anonymised)
}


def _load() -> list[dict]:
    if not STORE.exists():
        return []
    return [json.loads(l) for l in STORE.read_text().splitlines() if l.strip()]


def add_record(record: dict) -> int:
    if not record.get("wedding_code"):
        raise ValueError("wedding_code is required")
    STORE.parent.mkdir(parents=True, exist_ok=True)
    with open(STORE, "a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")
    return len(_load())


def stats() -> dict:
    records = _load()
    if not records:
        return {"weddings_recorded": 0,
                "note": "Empty moat. Start with the last 10 weddings from memory — even partial debriefs compound."}
    under = {}
    over = {}
    for r in records:
        for v in r.get("operations", {}).get("vendor_categories_that_underperformed", []):
            under[v] = under.get(v, 0) + 1
        for v in r.get("operations", {}).get("vendor_categories_that_overdelivered", []):
            over[v] = over.get(v, 0) + 1
    return {
        "weddings_recorded": len(records),
        "years_covered": sorted({r.get("year") for r in records if r.get("year")}),
        "vendor_underperformance_pattern": dict(sorted(under.items(), key=lambda x: -x[1])),
        "vendor_overdelivery_pattern": dict(sorted(over.items(), key=lambda x: -x[1])),
        "restraint_decisions_logged": sum(1 for r in records if r.get("design", {}).get("what_we_removed")),
        "quotables": [r["quotable"] for r in records if r.get("quotable")][:10],
    }


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    n = sub.add_parser("new")
    n.add_argument("--code", required=True)
    a = sub.add_parser("add")
    a.add_argument("path")
    sub.add_parser("stats")
    args = p.parse_args()

    if args.cmd == "new":
        template = dict(DEBRIEF_TEMPLATE)
        template["wedding_code"] = args.code
        print(json.dumps(template, indent=2, ensure_ascii=False))
    elif args.cmd == "add":
        count = add_record(json.loads(Path(args.path).read_text()))
        print(f"Recorded. Moat now holds {count} weddings.")
    else:
        print(json.dumps(stats(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
