"""
Smoke test — verifies the system's structure without API keys.
Run: python test_smoke.py
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).parent
failures = []


def check(name, fn):
    try:
        fn()
        print(f"  PASS  {name}")
    except Exception as e:
        failures.append(name)
        print(f"  FAIL  {name}: {e}")


# 1. All modules import (no API calls at import time)
def imports():
    sys.path.insert(0, str(ROOT))
    import calendar_reader, canva_manager, buffer_publisher
    import image_library, post_history, data_moat, repurpose_engine
    from agent_permissions import permission_gate

# 2. Brand context files valid
def brand_context():
    for b in ("pspl", "ps"):
        data = json.loads((ROOT / "brand_context" / f"{b}_voice.json").read_text())
        assert data["brand"], f"{b} missing brand key"

# 3. Schema valid JSON
def schema():
    json.loads((ROOT / "schemas" / "daily_package.json").read_text())

# 4. Permission registry integrity
def permissions():
    sys.path.insert(0, str(ROOT))
    from agent_permissions.permission_gate import ACTION_REGISTRY, PermissionLevel
    assert len(ACTION_REGISTRY) >= 30
    for aid, a in ACTION_REGISTRY.items():
        assert a.action_id == aid
        # No AUTO action may be external + irreversible
        if a.permission_level == PermissionLevel.AUTO:
            assert not (a.blast_radius == "external" and not a.reversible), \
                f"{aid} is AUTO but external+irreversible"

# 5. Post type detection
def detection():
    sys.path.insert(0, str(ROOT))
    from content_factory import detect_post_type
    assert detect_post_type("Reel: 15-second cinematic BTS") == "reel"
    assert detect_post_type("carousel series, 3 slides") == "carousel"
    assert detect_post_type("A single portrait image") == "single_image"

# 6. Image library round-trip
def images():
    sys.path.insert(0, str(ROOT))
    import image_library
    orig = image_library.INDEX
    image_library.INDEX = ROOT / "output" / "_test_index.json"
    try:
        image_library.add_image("test123", "test-wedding", ["mandap", "minimal"],
                                "Design Intelligence", usage="cleared-for-social")
        hits = image_library.match(["mandap"], "Design Intelligence")
        assert hits and hits[0]["drive_id"] == "test123"
    finally:
        image_library.INDEX.unlink(missing_ok=True)
        image_library.INDEX = orig

# 7. Post history similarity check
def history():
    sys.path.insert(0, str(ROOT))
    import post_history
    orig = post_history.HISTORY
    post_history.HISTORY = ROOT / "output" / "_test_history.jsonl"
    try:
        post_history.log_post("ps_linkedin", "The most expensive wedding I designed had almost nothing in it.")
        m = post_history.check_similarity("The most expensive wedding I have designed had nothing in it.")
        assert m, "similar hook not detected"
    finally:
        post_history.HISTORY.unlink(missing_ok=True)
        post_history.HISTORY = orig


for name, fn in [("module imports", imports), ("brand context", brand_context),
                 ("schema json", schema), ("permission registry", permissions),
                 ("post type detection", detection), ("image library", images),
                 ("post history", history)]:
    check(name, fn)

print(f"\n{'ALL PASS' if not failures else f'{len(failures)} FAILURES: {failures}'}")
sys.exit(1 if failures else 0)
