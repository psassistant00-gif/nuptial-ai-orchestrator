"""
PSPL RSVP Excel → CSV Converter
Converts SHRONIT_RSVP.xlsx / AAYUSHI_RSVP.xlsx to PSPL import format.

Usage:
  pip install openpyxl
  python convert_rsvp_excel.py SHRONIT_RSVP.xlsx shronit_guests.csv bride
  python convert_rsvp_excel.py AAYUSHI_RSVP.xlsx aayushi_guests.csv groom
"""
import sys
import csv
import re
from pathlib import Path

try:
    import openpyxl
except ImportError:
    print("Install openpyxl: pip install openpyxl")
    sys.exit(1)

# ── Column name aliases (add yours here if headers differ) ──────────────────
NAME_ALIASES    = ["name", "guest name", "guestname", "full name", "fullname", "naam"]
PHONE_ALIASES   = ["phone", "mobile", "contact", "number", "mob", "whatsapp", "ph"]
EMAIL_ALIASES   = ["email", "mail", "e-mail"]
STATUS_ALIASES  = ["rsvp", "rsvp status", "status", "response", "confirmed", "attending"]
COUNT_ALIASES   = ["count", "guests", "no of guests", "number of guests", "pax", "heads", "qty"]
NOTES_ALIASES   = ["notes", "note", "remarks", "comment", "comments", "remark"]
VIP_ALIASES     = ["vip", "vip level", "tier", "category", "type"]

STATUS_MAP = {
    "yes": "confirmed", "y": "confirmed", "confirmed": "confirmed",
    "attending": "confirmed", "coming": "confirmed", "will attend": "confirmed",
    "no": "declined", "n": "declined", "declined": "declined",
    "not coming": "declined", "cannot come": "declined",
    "maybe": "maybe", "may be": "maybe", "possibly": "maybe",
    "pending": "pending", "": "pending", "tbd": "pending",
}

VIP_MAP = {
    "vvip": "vvip", "very vip": "vvip", "vip": "vip",
    "standard": "standard", "normal": "standard", "regular": "standard", "": "standard",
}

def find_col(headers: list[str], aliases: list[str]) -> int | None:
    for i, h in enumerate(headers):
        if h.strip().lower() in aliases:
            return i
    return None

def clean_phone(v: str) -> str:
    if not v:
        return ""
    digits = re.sub(r"[^\d+]", "", str(v))
    if digits and not digits.startswith("+") and len(digits) == 10:
        digits = "+91" + digits
    return digits

def convert(input_path: str, output_path: str, family_side: str = "both"):
    wb = openpyxl.load_workbook(input_path, data_only=True)
    ws = wb.active
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        print("Empty sheet!")
        return

    # Find header row (first row with a "name" column)
    header_row_idx = None
    headers = []
    for i, row in enumerate(rows):
        cells = [str(c or "").strip().lower() for c in row]
        if any(a in cells for a in NAME_ALIASES):
            header_row_idx = i
            headers = cells
            break

    if header_row_idx is None:
        print("Could not find a header row with a 'Name' column.")
        print("Column headers found:", [str(r[0]) for r in rows[:5]])
        sys.exit(1)

    col_name   = find_col(headers, NAME_ALIASES)
    col_phone  = find_col(headers, PHONE_ALIASES)
    col_email  = find_col(headers, EMAIL_ALIASES)
    col_status = find_col(headers, STATUS_ALIASES)
    col_count  = find_col(headers, COUNT_ALIASES)
    col_notes  = find_col(headers, NOTES_ALIASES)
    col_vip    = find_col(headers, VIP_ALIASES)

    print(f"Detected columns: name={col_name}, phone={col_phone}, email={col_email}, "
          f"status={col_status}, count={col_count}, notes={col_notes}, vip={col_vip}")

    output_rows = []
    for row in rows[header_row_idx + 1:]:
        if col_name is None or col_name >= len(row):
            continue
        name = str(row[col_name] or "").strip()
        if not name:
            continue

        phone  = clean_phone(str(row[col_phone] or "") if col_phone is not None else "")
        email  = str(row[col_email] or "").strip() if col_email is not None else ""
        raw_st = str(row[col_status] or "").strip().lower() if col_status is not None else ""
        status = STATUS_MAP.get(raw_st, "pending")
        count  = str(row[col_count] or "1").strip() if col_count is not None else "1"
        try:
            count = str(max(1, int(float(count))))
        except (ValueError, TypeError):
            count = "1"
        notes  = str(row[col_notes] or "").strip() if col_notes is not None else ""
        raw_vip = str(row[col_vip] or "").strip().lower() if col_vip is not None else ""
        vip    = VIP_MAP.get(raw_vip, "standard")

        output_rows.append({
            "Name": name,
            "Phone": phone,
            "Email": email,
            "Family Side": family_side,
            "VIP Level": vip,
            "Guest Count": count,
            "RSVP Status": status,
            "Notes": notes,
        })

    fieldnames = ["Name", "Phone", "Email", "Family Side", "VIP Level", "Guest Count", "RSVP Status", "Notes"]
    with open(output_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, quoting=csv.QUOTE_ALL)
        writer.writeheader()
        writer.writerows(output_rows)

    print(f"Converted {len(output_rows)} guests → {output_path}")
    print("Sample first 3 rows:")
    for r in output_rows[:3]:
        print(" ", r)

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(0)
    inp  = sys.argv[1]
    out  = sys.argv[2]
    side = sys.argv[3] if len(sys.argv) > 3 else "both"
    if side not in ("bride", "groom", "both"):
        print("family_side must be bride, groom, or both")
        sys.exit(1)
    convert(inp, out, side)
