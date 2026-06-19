"""
PSPL Wedding Operations OS — Backend
FastAPI + Motor (async MongoDB) + JWT Auth + OpenAI GPT-4o via Emergent
"""
import os
import uuid
import json
import logging
import re
from datetime import datetime, timedelta, timezone
from typing import Optional, List, Any

import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends, Security, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, field_validator

load_dotenv()

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

# ── Config ────────────────────────────────────────────────────────────────────
MONGO_URL = os.environ.get("MONGODB_URL") or os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "pspl_wedding_os")
JWT_SECRET = os.environ.get("JWT_SECRET")
if not JWT_SECRET:
    raise RuntimeError("JWT_SECRET environment variable is required and must be set.")
JWT_ALGORITHM = "HS256"
JWT_EXPIRY_HOURS = 72
CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(",")
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "") or os.environ.get("EMERGENT_LLM_KEY", "")

# ── App & DB ───────────────────────────────────────────────────────────────────
app = FastAPI(title="PSPL Wedding OS", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client: AsyncIOMotorClient = None
db = None

@app.on_event("startup")
async def startup():
    global client, db
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    # Indexes
    await db.users.create_index("email", unique=True)
    await db.guests.create_index("wedding_id")
    await db.vendors.create_index("wedding_id")
    await db.weddings.create_index("user_id")
    logger.info("MongoDB connected and indexes ensured")

@app.on_event("shutdown")
async def shutdown():
    if client:
        client.close()

# ── Auth helpers ───────────────────────────────────────────────────────────────
security = HTTPBearer()

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)):
    payload = decode_token(credentials.credentials)
    user = await db.users.find_one({"id": payload["sub"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# ── Pydantic models ────────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str

class LoginRequest(BaseModel):
    email: str
    password: str

class WeddingCreate(BaseModel):
    title: str
    couple_names: str
    wedding_date: str
    location: str
    total_guests: int = 0
    status: str = "planning"

class WeddingUpdate(BaseModel):
    title: Optional[str] = None
    couple_names: Optional[str] = None
    wedding_date: Optional[str] = None
    location: Optional[str] = None
    total_guests: Optional[int] = None
    status: Optional[str] = None

class GuestCreate(BaseModel):
    wedding_id: str
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    rsvp_status: str = "pending"
    guest_count: int = 1
    family_side: Optional[str] = None  # bride / groom / both
    vip_level: Optional[str] = None    # standard / vip / vvip
    flight_number: Optional[str] = None
    arrival_date: Optional[str] = None
    arrival_time: Optional[str] = None
    hotel_required: bool = False
    pickup_required: bool = False
    special_requests: Optional[str] = None
    notes: Optional[str] = None
    coordinator_note: Optional[str] = None

class GuestUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    rsvp_status: Optional[str] = None
    guest_count: Optional[int] = None
    family_side: Optional[str] = None
    vip_level: Optional[str] = None
    flight_number: Optional[str] = None
    arrival_date: Optional[str] = None
    arrival_time: Optional[str] = None
    hotel_required: Optional[bool] = None
    pickup_required: Optional[bool] = None
    special_requests: Optional[str] = None
    notes: Optional[str] = None
    coordinator_note: Optional[str] = None
    last_contacted_at: Optional[str] = None

class BulkGuestRow(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    family_side: Optional[str] = None
    vip_level: Optional[str] = None
    guest_count: int = 1
    rsvp_status: str = "pending"
    notes: Optional[str] = None

class BulkImportRequest(BaseModel):
    wedding_id: str
    guests: List[BulkGuestRow]

class VendorCreate(BaseModel):
    wedding_id: str
    name: str
    category: str
    contact_person: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    total_amount: Optional[float] = None
    amount_paid: Optional[float] = None
    setup_time: Optional[str] = None
    notes: Optional[str] = None
    contract_url: Optional[str] = None
    status: str = "pending"

class VendorUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    contact_person: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    total_amount: Optional[float] = None
    amount_paid: Optional[float] = None
    setup_time: Optional[str] = None
    notes: Optional[str] = None
    contract_url: Optional[str] = None
    status: Optional[str] = None

class RSVPAnalyzeRequest(BaseModel):
    message: str
    wedding_id: str
    existing_guest_id: Optional[str] = None

class UpdateGuestFromAnalysisRequest(BaseModel):
    guest_id: str
    analysis: dict

class GenerateReplyRequest(BaseModel):
    guest_name: str
    analysis: dict
    wedding_title: str
    wedding_date: str
    wedding_location: str

class MarkContactedRequest(BaseModel):
    guest_id: str

class CommunicationLogCreate(BaseModel):
    guest_id: str
    message_type: str
    message_content: str
    sender: str = "coordinator"
    response_status: str = "sent"

# ── Serialiser ─────────────────────────────────────────────────────────────────
def serialize(doc: dict) -> dict:
    if doc is None:
        return None
    doc = {k: v for k, v in doc.items() if k != "_id"}
    return doc

# ── Auth routes ────────────────────────────────────────────────────────────────
@app.get("/api/")
async def healthcheck():
    return {"status": "ok", "service": "PSPL Wedding OS"}

@app.post("/api/auth/register")
async def register(body: RegisterRequest):
    existing = await db.users.find_one({"email": body.email.lower().strip()})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    if len(body.password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": body.email.lower().strip(),
        "name": body.name.strip(),
        "password": hash_password(body.password),
        "role": "planner",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user)
    token = create_token(user_id, user["email"])
    return {"token": token, "user": {k: v for k, v in user.items() if k not in ("_id", "password")}}

@app.post("/api/auth/login")
async def login(body: LoginRequest):
    user = await db.users.find_one({"email": body.email.lower().strip()})
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(user["id"], user["email"])
    safe_user = {k: v for k, v in user.items() if k not in ("_id", "password")}
    return {"token": token, "user": safe_user}

@app.get("/api/auth/me")
async def me(current_user=Depends(get_current_user)):
    return {k: v for k, v in current_user.items() if k not in ("_id", "password")}

# ── Wedding routes ─────────────────────────────────────────────────────────────
@app.post("/api/weddings")
async def create_wedding(body: WeddingCreate, current_user=Depends(get_current_user)):
    wedding = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        **body.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.weddings.insert_one(wedding)
    return serialize(wedding)

@app.get("/api/weddings")
async def list_weddings(current_user=Depends(get_current_user)):
    docs = await db.weddings.find({"user_id": current_user["id"]}).to_list(100)
    return [serialize(d) for d in docs]

@app.get("/api/weddings/{wedding_id}")
async def get_wedding(wedding_id: str, current_user=Depends(get_current_user)):
    doc = await db.weddings.find_one({"id": wedding_id, "user_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Wedding not found")
    return serialize(doc)

@app.patch("/api/weddings/{wedding_id}")
async def update_wedding(wedding_id: str, body: WeddingUpdate, current_user=Depends(get_current_user)):
    doc = await db.weddings.find_one({"id": wedding_id, "user_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Wedding not found")
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.weddings.update_one({"id": wedding_id}, {"$set": updates})
    updated = await db.weddings.find_one({"id": wedding_id})
    return serialize(updated)

@app.delete("/api/weddings/{wedding_id}")
async def delete_wedding(wedding_id: str, current_user=Depends(get_current_user)):
    doc = await db.weddings.find_one({"id": wedding_id, "user_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Wedding not found")
    await db.weddings.delete_one({"id": wedding_id})
    return {"message": "Wedding deleted"}

# ── Guest routes ───────────────────────────────────────────────────────────────
@app.post("/api/guests")
async def create_guest(body: GuestCreate, current_user=Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": body.wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    guest = {
        "id": str(uuid.uuid4()),
        **body.model_dump(),
        "last_contacted_at": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.guests.insert_one(guest)
    return serialize(guest)

@app.get("/api/guests/{wedding_id}")
async def list_guests(wedding_id: str, current_user=Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    docs = await db.guests.find({"wedding_id": wedding_id}).to_list(2000)
    return [serialize(d) for d in docs]

@app.put("/api/guests/{guest_id}")
async def update_guest(guest_id: str, body: GuestUpdate, current_user=Depends(get_current_user)):
    guest = await db.guests.find_one({"id": guest_id})
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    wedding = await db.weddings.find_one({"id": guest["wedding_id"], "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=403, detail="Access denied")
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.guests.update_one({"id": guest_id}, {"$set": updates})
    updated = await db.guests.find_one({"id": guest_id})
    return serialize(updated)

@app.delete("/api/guests/{guest_id}")
async def delete_guest(guest_id: str, current_user=Depends(get_current_user)):
    guest = await db.guests.find_one({"id": guest_id})
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    wedding = await db.weddings.find_one({"id": guest["wedding_id"], "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=403, detail="Access denied")
    # Soft delete
    await db.guests.update_one({"id": guest_id}, {"$set": {"deleted_at": datetime.now(timezone.utc).isoformat()}})
    return {"message": "Guest deleted"}

@app.post("/api/guests/bulk-import")
async def bulk_import(body: BulkImportRequest, current_user=Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": body.wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")

    existing = await db.guests.find({"wedding_id": body.wedding_id, "deleted_at": {"$exists": False}}).to_list(2000)
    existing_phones = {g["phone"] for g in existing if g.get("phone")}
    existing_names_lower = {g["name"].lower().strip() for g in existing}

    created, skipped = 0, 0
    now = datetime.now(timezone.utc).isoformat()
    for row in body.guests:
        # Dedup: skip if phone already exists or name exact match
        if row.phone and row.phone.strip() in existing_phones:
            skipped += 1
            continue
        if row.name.lower().strip() in existing_names_lower:
            skipped += 1
            continue
        guest = {
            "id": str(uuid.uuid4()),
            "wedding_id": body.wedding_id,
            **row.model_dump(),
            "last_contacted_at": None,
            "created_at": now,
            "updated_at": now,
        }
        await db.guests.insert_one(guest)
        existing_phones.add(row.phone or "")
        existing_names_lower.add(row.name.lower().strip())
        created += 1

    return {"created": created, "skipped": skipped, "total": len(body.guests)}

@app.post("/api/guests/mark-contacted")
async def mark_contacted(body: MarkContactedRequest, current_user=Depends(get_current_user)):
    guest = await db.guests.find_one({"id": body.guest_id})
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    wedding = await db.weddings.find_one({"id": guest["wedding_id"], "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=403, detail="Access denied")
    now = datetime.now(timezone.utc).isoformat()
    await db.guests.update_one({"id": body.guest_id}, {"$set": {"last_contacted_at": now, "updated_at": now}})
    updated = await db.guests.find_one({"id": body.guest_id})
    return serialize(updated)

# ── Vendor routes ──────────────────────────────────────────────────────────────
@app.post("/api/vendors")
async def create_vendor(body: VendorCreate, current_user=Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": body.wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    vendor = {
        "id": str(uuid.uuid4()),
        **body.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.vendors.insert_one(vendor)
    return serialize(vendor)

@app.get("/api/vendors/{wedding_id}")
async def list_vendors(wedding_id: str, current_user=Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    docs = await db.vendors.find({"wedding_id": wedding_id}).to_list(500)
    return [serialize(d) for d in docs]

@app.put("/api/vendors/{vendor_id}")
async def update_vendor(vendor_id: str, body: VendorUpdate, current_user=Depends(get_current_user)):
    vendor = await db.vendors.find_one({"id": vendor_id})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    wedding = await db.weddings.find_one({"id": vendor["wedding_id"], "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=403, detail="Access denied")
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.vendors.update_one({"id": vendor_id}, {"$set": updates})
    updated = await db.vendors.find_one({"id": vendor_id})
    return serialize(updated)

@app.delete("/api/vendors/{vendor_id}")
async def delete_vendor(vendor_id: str, current_user=Depends(get_current_user)):
    vendor = await db.vendors.find_one({"id": vendor_id})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    wedding = await db.weddings.find_one({"id": vendor["wedding_id"], "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=403, detail="Access denied")
    await db.vendors.delete_one({"id": vendor_id})
    return {"message": "Vendor deleted"}

# ── RSVP / AI routes ───────────────────────────────────────────────────────────
def _get_openai_client():
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=503, detail="OPENAI_API_KEY not configured")
    from openai import AsyncOpenAI
    return AsyncOpenAI(api_key=OPENAI_API_KEY)

RSVP_SYSTEM_PROMPT = """You are an expert RSVP coordinator for a luxury Indian wedding company called PSPL.
Your job is to analyse a WhatsApp message from a guest and extract structured RSVP information.

You MUST respond with valid JSON only — no markdown, no explanation, just the JSON object.

RSVP stages:
1 = Invite sent, no response
2 = Responded (attending)
3 = Responded (not attending)
4 = Needs more info
5 = Travel details received
6 = Logistics confirmed (hotel/pickup)
7 = Fully confirmed
8 = Last-minute change

Return exactly this JSON schema:
{
  "guest_name": string or null,
  "rsvp_status": "confirmed" | "declined" | "maybe" | "pending",
  "number_of_guests": integer,
  "travel_details_provided": boolean,
  "arrival_date": string or null,
  "arrival_time": string or null,
  "flight_train_details": string or null,
  "hotel_required": boolean,
  "pickup_required": boolean,
  "special_requests": string or null,
  "missing_information": [string],
  "current_stage": integer (1-8),
  "recommended_action": string,
  "confidence_score": float (0.0-1.0),
  "sheet_row_format": "Name | Status | Guests | Arrival | Flight | Hotel | Pickup | Notes"
}"""

@app.post("/api/rsvp/analyze")
async def rsvp_analyze(body: RSVPAnalyzeRequest, current_user=Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": body.wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")

    client = _get_openai_client()
    context = f"Wedding: {wedding['title']} | Date: {wedding['wedding_date']} | Venue: {wedding['location']}"
    prompt = f"Wedding context: {context}\n\nWhatsApp message to analyse:\n\n{body.message}"

    analysis = None
    last_error = None
    for attempt in range(3):
        try:
            response = await client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": RSVP_SYSTEM_PROMPT},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.1,
            )
            raw = response.choices[0].message.content.strip()
            raw = re.sub(r"^```[a-z]*\n?", "", raw).rstrip("`").strip()
            analysis = json.loads(raw)
            break
        except json.JSONDecodeError as e:
            last_error = str(e)
            logger.warning(f"LLM JSON parse error attempt {attempt+1}: {e}")
        except Exception as e:
            last_error = str(e)
            logger.warning(f"LLM call error attempt {attempt+1}: {e}")

    if analysis is None:
        raise HTTPException(status_code=502, detail=f"LLM parse failed after 3 attempts: {last_error}")

    # Store audit log
    log_doc = {
        "id": str(uuid.uuid4()),
        "wedding_id": body.wedding_id,
        "user_id": current_user["id"],
        "original_message": body.message,
        "analysis": analysis,
        "existing_guest_id": body.existing_guest_id,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.rsvp_analyses.insert_one(log_doc)

    return {"analysis": analysis, "analysis_id": log_doc["id"]}

@app.post("/api/rsvp/update-guest")
async def rsvp_update_guest(body: UpdateGuestFromAnalysisRequest, current_user=Depends(get_current_user)):
    guest = await db.guests.find_one({"id": body.guest_id})
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    wedding = await db.weddings.find_one({"id": guest["wedding_id"], "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=403, detail="Access denied")

    a = body.analysis
    now = datetime.now(timezone.utc).isoformat()
    updates = {
        "rsvp_status": a.get("rsvp_status", guest.get("rsvp_status")),
        "guest_count": a.get("number_of_guests", guest.get("guest_count", 1)),
        "arrival_date": a.get("arrival_date") or guest.get("arrival_date"),
        "arrival_time": a.get("arrival_time") or guest.get("arrival_time"),
        "flight_number": a.get("flight_train_details") or guest.get("flight_number"),
        "hotel_required": a.get("hotel_required", guest.get("hotel_required", False)),
        "pickup_required": a.get("pickup_required", guest.get("pickup_required", False)),
        "special_requests": a.get("special_requests") or guest.get("special_requests"),
        "last_contacted_at": now,
        "updated_at": now,
    }
    await db.guests.update_one({"id": body.guest_id}, {"$set": updates})
    updated = await db.guests.find_one({"id": body.guest_id})
    return serialize(updated)

@app.post("/api/rsvp/generate-reply")
async def generate_reply(body: GenerateReplyRequest, current_user=Depends(get_current_user)):
    client = _get_openai_client()
    a = body.analysis
    missing = ", ".join(a.get("missing_information", [])) or "none"
    prompt = f"""Draft a warm, professional WhatsApp reply from a luxury wedding coordinator.

Guest name: {body.guest_name}
RSVP status: {a.get("rsvp_status", "unknown")}
Wedding: {body.wedding_title} on {body.wedding_date} at {body.wedding_location}
Missing info still needed: {missing}
Stage: {a.get("current_stage", 1)}/8
Recommended action: {a.get("recommended_action", "")}

Rules:
- Warm, professional, brief (3-4 sentences max)
- Address the guest by first name
- If confirmed: express joy + ask for any missing logistics
- If declined: express understanding + best wishes
- No emojis
- End with coordinator's name placeholder: [Your Name]"""

    try:
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are a luxury wedding coordinator drafting WhatsApp messages."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.7,
        )
        return {"reply": response.choices[0].message.content.strip()}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"LLM error: {str(e)}")

# ── Control Tower ──────────────────────────────────────────────────────────────
@app.get("/api/rsvp/control-tower/{wedding_id}")
async def control_tower(wedding_id: str, current_user=Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")

    guests = await db.guests.find({"wedding_id": wedding_id, "deleted_at": {"$exists": False}}).to_list(2000)
    now = datetime.now(timezone.utc)

    total = len(guests)
    confirmed = sum(1 for g in guests if g.get("rsvp_status") == "confirmed")
    declined = sum(1 for g in guests if g.get("rsvp_status") == "declined")
    pending = sum(1 for g in guests if g.get("rsvp_status") == "pending")
    maybe = sum(1 for g in guests if g.get("rsvp_status") == "maybe")
    total_pax = sum(g.get("guest_count", 1) for g in guests if g.get("rsvp_status") == "confirmed")
    hotel_needed = sum(1 for g in guests if g.get("hotel_required") and g.get("rsvp_status") == "confirmed")
    pickup_needed = sum(1 for g in guests if g.get("pickup_required") and g.get("rsvp_status") == "confirmed")

    # Follow-up queue: use last_contacted_at if set, else created_at
    urgent, overdue, recent, no_response = [], [], [], []
    for g in guests:
        if g.get("rsvp_status") in ("confirmed", "declined"):
            continue
        ref_time_str = g.get("last_contacted_at") or g.get("created_at")
        try:
            ref_time = datetime.fromisoformat(ref_time_str.replace("Z", "+00:00"))
            if ref_time.tzinfo is None:
                ref_time = ref_time.replace(tzinfo=timezone.utc)
        except Exception:
            ref_time = now
        days_since = (now - ref_time).days
        entry = {**serialize(g), "days_since_contact": days_since}
        if days_since >= 5:
            urgent.append(entry)
        elif days_since >= 3:
            overdue.append(entry)
        elif days_since >= 1:
            recent.append(entry)
        else:
            no_response.append(entry)

    # Alerts
    alerts = []
    if urgent:
        alerts.append({"type": "critical", "message": f"{len(urgent)} guests not responded in 5+ days", "count": len(urgent)})
    if hotel_needed > 0:
        alerts.append({"type": "info", "message": f"{hotel_needed} confirmed guests need hotel arrangement", "count": hotel_needed})
    if pickup_needed > 0:
        alerts.append({"type": "info", "message": f"{pickup_needed} confirmed guests need pickup", "count": pickup_needed})
    vip_pending = sum(1 for g in guests if g.get("vip_level") in ("vip", "vvip") and g.get("rsvp_status") == "pending")
    if vip_pending > 0:
        alerts.append({"type": "warning", "message": f"{vip_pending} VIP/VVIP guests still pending", "count": vip_pending})

    # VIP breakdown
    vvip = [serialize(g) for g in guests if g.get("vip_level") == "vvip"]
    vip = [serialize(g) for g in guests if g.get("vip_level") == "vip"]

    # Arrival timeline (confirmed with arrival_date)
    arriving = [serialize(g) for g in guests if g.get("arrival_date") and g.get("rsvp_status") == "confirmed"]
    arriving.sort(key=lambda x: x.get("arrival_date", ""))

    return {
        "summary": {
            "total_guests": total,
            "confirmed": confirmed,
            "declined": declined,
            "pending": pending,
            "maybe": maybe,
            "total_confirmed_pax": total_pax,
            "hotel_needed": hotel_needed,
            "pickup_needed": pickup_needed,
            "response_rate": round((confirmed + declined) / total * 100, 1) if total > 0 else 0,
        },
        "message_queue": {
            "urgent": urgent,
            "overdue": overdue,
            "recently_contacted": recent,
            "no_response_yet": no_response,
        },
        "alerts": alerts,
        "vip_guests": {"vvip": vvip, "vip": vip},
        "arrival_timeline": arriving,
        "all_guests": [serialize(g) for g in guests],
        "last_updated": now.isoformat(),
    }

@app.get("/api/rsvp/follow-ups/{wedding_id}")
async def follow_ups(wedding_id: str, current_user=Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    guests = await db.guests.find({
        "wedding_id": wedding_id,
        "rsvp_status": {"$in": ["pending", "maybe"]},
        "deleted_at": {"$exists": False}
    }).to_list(2000)
    now = datetime.now(timezone.utc)
    result = []
    for g in guests:
        ref = g.get("last_contacted_at") or g.get("created_at", now.isoformat())
        try:
            ref_dt = datetime.fromisoformat(ref.replace("Z", "+00:00"))
            if ref_dt.tzinfo is None:
                ref_dt = ref_dt.replace(tzinfo=timezone.utc)
        except Exception:
            ref_dt = now
        days = (now - ref_dt).days
        result.append({**serialize(g), "days_since_contact": days, "priority": "urgent" if days >= 5 else "high" if days >= 3 else "normal"})
    result.sort(key=lambda x: x["days_since_contact"], reverse=True)
    return result

@app.get("/api/rsvp/analytics/{wedding_id}")
async def rsvp_analytics(wedding_id: str, current_user=Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    guests = await db.guests.find({"wedding_id": wedding_id, "deleted_at": {"$exists": False}}).to_list(2000)
    total = len(guests)
    by_status = {}
    by_side = {}
    by_vip = {}
    for g in guests:
        s = g.get("rsvp_status", "pending")
        by_status[s] = by_status.get(s, 0) + 1
        side = g.get("family_side", "unknown") or "unknown"
        by_side[side] = by_side.get(side, 0) + 1
        vip = g.get("vip_level", "standard") or "standard"
        by_vip[vip] = by_vip.get(vip, 0) + 1
    return {
        "total": total,
        "by_status": by_status,
        "by_family_side": by_side,
        "by_vip_level": by_vip,
        "confirmed_pax": sum(g.get("guest_count", 1) for g in guests if g.get("rsvp_status") == "confirmed"),
        "hotel_needed": sum(1 for g in guests if g.get("hotel_required") and g.get("rsvp_status") == "confirmed"),
        "pickup_needed": sum(1 for g in guests if g.get("pickup_required") and g.get("rsvp_status") == "confirmed"),
    }

# ── Communication Log ──────────────────────────────────────────────────────────
@app.post("/api/rsvp/communication-log")
async def add_log(body: CommunicationLogCreate, current_user=Depends(get_current_user)):
    guest = await db.guests.find_one({"id": body.guest_id})
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    log = {
        "id": str(uuid.uuid4()),
        **body.model_dump(),
        "coordinator_id": current_user["id"],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.communication_logs.insert_one(log)
    # Also update last_contacted_at
    await db.guests.update_one({"id": body.guest_id}, {"$set": {"last_contacted_at": log["created_at"]}})
    return serialize(log)

@app.get("/api/rsvp/communication-log/{guest_id}")
async def get_logs(guest_id: str, current_user=Depends(get_current_user)):
    logs = await db.communication_logs.find({"guest_id": guest_id}).to_list(200)
    return [serialize(l) for l in logs]

# ── Guest export ───────────────────────────────────────────────────────────────
@app.get("/api/guests/{wedding_id}/export-csv")
async def export_csv(wedding_id: str, current_user=Depends(get_current_user)):
    from fastapi.responses import StreamingResponse
    import io
    wedding = await db.weddings.find_one({"id": wedding_id, "user_id": current_user["id"]})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    guests = await db.guests.find({"wedding_id": wedding_id, "deleted_at": {"$exists": False}}).to_list(2000)
    lines = ["Name,Phone,Email,Family Side,VIP Level,RSVP Status,Guest Count,Arrival Date,Arrival Time,Flight,Hotel Required,Pickup Required,Special Requests,Notes"]
    for g in guests:
        def esc(v):
            v = str(v or "")
            if "," in v or '"' in v:
                v = '"' + v.replace('"', '""') + '"'
            return v
        lines.append(",".join([
            esc(g.get("name")), esc(g.get("phone")), esc(g.get("email")),
            esc(g.get("family_side")), esc(g.get("vip_level")),
            esc(g.get("rsvp_status")), esc(g.get("guest_count", 1)),
            esc(g.get("arrival_date")), esc(g.get("arrival_time")),
            esc(g.get("flight_number")), esc(g.get("hotel_required")),
            esc(g.get("pickup_required")), esc(g.get("special_requests")), esc(g.get("notes")),
        ]))
    content = "\n".join(lines)
    return StreamingResponse(
        io.StringIO(content),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=guests_{wedding_id}.csv"},
    )

# ── Serve React frontend ───────────────────────────────────────────────────────
_frontend_build = os.path.join(os.path.dirname(__file__), "..", "frontend", "build")
_assets_dir = os.path.join(_frontend_build, "assets")
if os.path.isdir(_assets_dir):
    app.mount("/assets", StaticFiles(directory=_assets_dir), name="assets")

if os.path.isdir(_frontend_build):
    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        index = os.path.join(_frontend_build, "index.html")
        return FileResponse(index)
