"""
Reads today's row from the PSPL Media Operating System Google Sheet.
Parses deliverables into a structured DayBrief object.
"""
import os
import re
from dataclasses import dataclass, field
from datetime import date, datetime
from typing import Optional
# gspread + google-auth are imported lazily inside _get_sheets_client so the
# module can be imported (and tested) without Google credentials installed.


SPREADSHEET_ID = "1wwGZ8nfib_nAI3BFBd102Yp9jPOwiRroyGSuVjbKC6I"
CALENDAR_SHEET = "90-DAY CALENDAR"

SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets.readonly",
    "https://www.googleapis.com/auth/drive.readonly",
]

# Column indices (0-based) — matches the MOS sheet structure
COL_DATE = 0
COL_DAY = 1
COL_WEEK = 2
COL_MONTH_THEME = 3
COL_WEEKLY_ARC = 4
COL_PSPL_IG = 5
COL_PS_IG = 6
COL_PSPL_LINKEDIN = 7
COL_PS_LINKEDIN = 8
COL_PINTEREST = 9
COL_PR_ACTION = 10
COL_STATUS = 11


@dataclass
class DayBrief:
    date: date
    day_name: str
    week: str
    month_theme: str
    weekly_arc: str
    pspl_instagram: Optional[str] = None
    ps_instagram: Optional[str] = None
    pspl_linkedin: Optional[str] = None
    ps_linkedin: Optional[str] = None
    pinterest: Optional[str] = None
    pr_action: Optional[str] = None
    status: str = "Pending"
    active_platforms: list = field(default_factory=list)

    def __post_init__(self):
        self.active_platforms = [
            p for p, v in [
                ("pspl_instagram", self.pspl_instagram),
                ("ps_instagram", self.ps_instagram),
                ("ps_linkedin", self.ps_linkedin),
                ("pinterest", self.pinterest),
                ("pr", self.pr_action),
            ] if v and v.strip()
        ]


def _get_sheets_client():
    import gspread
    from google.oauth2.service_account import Credentials
    creds_path = os.environ.get("GOOGLE_SERVICE_ACCOUNT_JSON")
    if creds_path and os.path.exists(creds_path):
        creds = Credentials.from_service_account_file(creds_path, scopes=SCOPES)
    else:
        # Fall back to application default credentials (works in GCP / GitHub Actions with Workload Identity)
        from google.auth import default
        creds, _ = default(scopes=SCOPES)
    return gspread.authorize(creds)


def _parse_date(cell: str) -> Optional[date]:
    """Parse date strings like '09 Jun', '9 Jun 2026'."""
    cell = cell.strip()
    current_year = datetime.now().year
    for fmt in ("%d %b %Y", "%d %b", "%d-%b", "%-d %b"):
        try:
            d = datetime.strptime(cell if len(cell) > 6 else f"{cell} {current_year}", fmt if len(cell) > 6 else f"{fmt} %Y")
            return d.date()
        except ValueError:
            continue
    return None


def get_today_brief(target_date: Optional[date] = None) -> Optional[DayBrief]:
    """Fetch the calendar row for target_date (defaults to today)."""
    target = target_date or date.today()
    client = _get_sheets_client()
    sheet = client.open_by_key(SPREADSHEET_ID).worksheet(CALENDAR_SHEET)
    rows = sheet.get_all_values()

    for row in rows:
        if len(row) < 6:
            continue
        parsed = _parse_date(row[COL_DATE])
        if parsed and parsed == target:
            def safe_get(idx: int) -> Optional[str]:
                val = row[idx].strip() if idx < len(row) else ""
                return val if val else None

            return DayBrief(
                date=parsed,
                day_name=safe_get(COL_DAY) or "",
                week=safe_get(COL_WEEK) or "",
                month_theme=safe_get(COL_MONTH_THEME) or "",
                weekly_arc=safe_get(COL_WEEKLY_ARC) or "",
                pspl_instagram=safe_get(COL_PSPL_IG),
                ps_instagram=safe_get(COL_PS_IG),
                pspl_linkedin=safe_get(COL_PSPL_LINKEDIN),
                ps_linkedin=safe_get(COL_PS_LINKEDIN),
                pinterest=safe_get(COL_PINTEREST),
                pr_action=safe_get(COL_PR_ACTION),
                status=safe_get(COL_STATUS) or "Pending",
            )
    return None


def get_week_briefs(week_label: str) -> list[DayBrief]:
    """Fetch all rows for a given week label (e.g. 'Week 2')."""
    client = _get_sheets_client()
    sheet = client.open_by_key(SPREADSHEET_ID).worksheet(CALENDAR_SHEET)
    rows = sheet.get_all_values()
    results = []
    for row in rows:
        if len(row) < 6:
            continue
        if row[COL_WEEK].strip().lower() == week_label.lower():
            parsed = _parse_date(row[COL_DATE])
            if parsed:
                def safe_get(idx: int) -> Optional[str]:
                    val = row[idx].strip() if idx < len(row) else ""
                    return val if val else None
                results.append(DayBrief(
                    date=parsed,
                    day_name=safe_get(COL_DAY) or "",
                    week=safe_get(COL_WEEK) or "",
                    month_theme=safe_get(COL_MONTH_THEME) or "",
                    weekly_arc=safe_get(COL_WEEKLY_ARC) or "",
                    pspl_instagram=safe_get(COL_PSPL_IG),
                    ps_instagram=safe_get(COL_PS_IG),
                    pspl_linkedin=safe_get(COL_PSPL_LINKEDIN),
                    ps_linkedin=safe_get(COL_PS_LINKEDIN),
                    pinterest=safe_get(COL_PINTEREST),
                    pr_action=safe_get(COL_PR_ACTION),
                    status=safe_get(COL_STATUS) or "Pending",
                ))
    return results
