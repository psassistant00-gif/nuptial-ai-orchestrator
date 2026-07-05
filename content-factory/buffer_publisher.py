"""
Buffer publisher — pushes a day's publishing_package.json into Buffer queues.

Requires: BUFFER_ACCESS_TOKEN env var and profile IDs mapped below.
Falls back to printing a manual checklist if the token is missing.
"""
import json
import logging
import os
from pathlib import Path

import urllib.request
import urllib.parse

logger = logging.getLogger(__name__)

BUFFER_API = "https://api.bufferapp.com/1"

# Fill these once from Buffer → each connected channel's profile id
PROFILE_IDS = {
    "@psplweddings": os.environ.get("BUFFER_PROFILE_PSPL_IG", ""),
    "@pankhurysharmapvtltd": os.environ.get("BUFFER_PROFILE_PS_IG", ""),
    "Pankhury Sharma": os.environ.get("BUFFER_PROFILE_PS_LINKEDIN", ""),
    "PSPL Weddings": os.environ.get("BUFFER_PROFILE_PSPL_PINTEREST", ""),
}


def _post(endpoint: str, data: dict) -> dict:
    token = os.environ["BUFFER_ACCESS_TOKEN"]
    payload = urllib.parse.urlencode({**data, "access_token": token}).encode()
    req = urllib.request.Request(f"{BUFFER_API}/{endpoint}", data=payload)
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read())


def publish_package(package_path: str | Path, schedule: bool = True) -> list[dict]:
    """
    Push every item in a publishing_package.json to Buffer.
    schedule=True queues at suggested_post_time; False adds to top of queue.
    Returns list of Buffer responses (or manual checklist items if no token).
    """
    package = json.loads(Path(package_path).read_text())
    items = (
        package.get("instagram_posts", [])
        + package.get("linkedin_posts", [])
        + package.get("pinterest_pins", [])
    )

    if not os.environ.get("BUFFER_ACCESS_TOKEN"):
        logger.warning("BUFFER_ACCESS_TOKEN not set — emitting manual checklist")
        return [{"status": "manual", "account": i.get("account"),
                 "text": i.get("caption") or i.get("title"),
                 "time": i.get("suggested_post_time")} for i in items]

    results = []
    for item in items:
        profile_id = PROFILE_IDS.get(item.get("account", ""), "")
        if not profile_id:
            results.append({"status": "skipped_no_profile", "account": item.get("account")})
            continue
        text = item.get("caption", "") or item.get("title", "")
        if item.get("hashtags_string"):
            text = f"{text}\n\n{item['hashtags_string']}"
        data = {"profile_ids[]": profile_id, "text": text}
        if schedule and item.get("suggested_post_time"):
            data["scheduled_at"] = item["suggested_post_time"]
        try:
            results.append(_post("updates/create.json", data))
        except Exception as e:
            logger.error(f"Buffer push failed for {item.get('account')}: {e}")
            results.append({"status": "error", "account": item.get("account"), "error": str(e)})
    return results
