from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from emergentintegrations.llm.openai import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

JWT_SECRET = os.environ.get('JWT_SECRET', 'wedding-ops-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 72

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    role: str = "planner"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    token: str
    user: User

class Wedding(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    couple_names: str
    wedding_date: str
    location: str
    status: str = "planning"
    user_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WeddingCreate(BaseModel):
    title: str
    couple_names: str
    wedding_date: str
    location: str

class Guest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    wedding_id: str
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    rsvp_status: str = "pending"
    guest_count: int = 1
    flight_number: Optional[str] = None
    arrival_date: Optional[str] = None
    arrival_time: Optional[str] = None
    hotel_name: Optional[str] = None
    room_number: Optional[str] = None
    pickup_required: bool = False
    pickup_time: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GuestCreate(BaseModel):
    wedding_id: str
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    rsvp_status: str = "pending"
    guest_count: int = 1
    flight_number: Optional[str] = None
    arrival_date: Optional[str] = None
    arrival_time: Optional[str] = None
    hotel_name: Optional[str] = None
    room_number: Optional[str] = None
    pickup_required: bool = False
    pickup_time: Optional[str] = None
    notes: Optional[str] = None

class GuestUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    rsvp_status: Optional[str] = None
    guest_count: Optional[int] = None
    flight_number: Optional[str] = None
    arrival_date: Optional[str] = None
    arrival_time: Optional[str] = None
    hotel_name: Optional[str] = None
    room_number: Optional[str] = None
    pickup_required: Optional[bool] = None
    pickup_time: Optional[str] = None
    notes: Optional[str] = None

class Vendor(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    wedding_id: str
    name: str
    category: str
    contact_person: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    total_amount: float = 0
    amount_paid: float = 0
    setup_time: Optional[str] = None
    notes: Optional[str] = None
    contract_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VendorCreate(BaseModel):
    wedding_id: str
    name: str
    category: str
    contact_person: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    total_amount: float = 0
    amount_paid: float = 0
    setup_time: Optional[str] = None
    notes: Optional[str] = None
    contract_url: Optional[str] = None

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

class AIRequest(BaseModel):
    prompt: str
    context: Optional[dict] = None

class RSVPAnalysisRequest(BaseModel):
    message: str
    wedding_id: str
    existing_guest_id: Optional[str] = None

class RSVPAnalysisResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    guest_name: str
    rsvp_status: str
    number_of_guests: Optional[int] = None
    travel_details_provided: bool = False
    arrival_date: Optional[str] = None
    arrival_time: Optional[str] = None
    flight_train_details: Optional[str] = None
    hotel_required: str = "Unknown"
    pickup_required: str = "Unknown"
    special_requests: Optional[str] = None
    missing_information: List[str]
    current_stage: str
    recommended_action: str
    sheet_row_format: str
    confidence_score: float

class MessageQueueItem(BaseModel):
    guest_id: str
    guest_name: str
    phone: Optional[str]
    last_message: Optional[str]
    timestamp: datetime
    status: str
    queue_column: str

class GuestRiskAssessment(BaseModel):
    guest_id: str
    risk_level: str
    risk_factors: List[str]
    confidence: float
    recommended_intervention: str

class BulkGuestImport(BaseModel):
    wedding_id: str
    guests: List[dict]

class AIReplyRequest(BaseModel):
    analysis: dict
    guest_name: str
    missing_info: List[str]

class CommunicationLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    guest_id: str
    message_type: str
    message_content: str
    sender: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    response_status: Optional[str] = None

# Auth helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    payload = {
        'user_id': user_id,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload['user_id']
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

# Auth routes
@api_router.get("/")
async def root():
    return {"message": "Wedding Operations API", "status": "active"}

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(email=user_data.email, name=user_data.name)
    user_dict = user.model_dump()
    user_dict['password'] = hash_password(user_data.password)
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    token = create_token(user.id)
    
    return TokenResponse(token=token, user=user)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user_doc['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    user = User(**{k: v for k, v in user_doc.items() if k != 'password'})
    token = create_token(user.id)
    
    return TokenResponse(token=token, user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(user_id: str = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)

# Wedding routes
@api_router.post("/weddings", response_model=Wedding)
async def create_wedding(wedding_data: WeddingCreate, user_id: str = Depends(get_current_user)):
    wedding = Wedding(**wedding_data.model_dump(), user_id=user_id)
    wedding_dict = wedding.model_dump()
    wedding_dict['created_at'] = wedding_dict['created_at'].isoformat()
    
    await db.weddings.insert_one(wedding_dict)
    return wedding

@api_router.get("/weddings", response_model=List[Wedding])
async def get_weddings(user_id: str = Depends(get_current_user)):
    weddings = await db.weddings.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    
    for wedding in weddings:
        if isinstance(wedding['created_at'], str):
            wedding['created_at'] = datetime.fromisoformat(wedding['created_at'])
    
    return weddings

@api_router.get("/weddings/{wedding_id}", response_model=Wedding)
async def get_wedding(wedding_id: str, user_id: str = Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": wedding_id, "user_id": user_id}, {"_id": 0})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    
    if isinstance(wedding['created_at'], str):
        wedding['created_at'] = datetime.fromisoformat(wedding['created_at'])
    
    return Wedding(**wedding)

# Guest routes
@api_router.post("/guests", response_model=Guest)
async def create_guest(guest_data: GuestCreate, user_id: str = Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": guest_data.wedding_id, "user_id": user_id}, {"_id": 0})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    
    guest = Guest(**guest_data.model_dump())
    guest_dict = guest.model_dump()
    guest_dict['created_at'] = guest_dict['created_at'].isoformat()
    
    await db.guests.insert_one(guest_dict)
    return guest

@api_router.get("/guests/{wedding_id}", response_model=List[Guest])
async def get_guests(wedding_id: str, user_id: str = Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": wedding_id, "user_id": user_id}, {"_id": 0})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    
    guests = await db.guests.find({"wedding_id": wedding_id}, {"_id": 0}).to_list(1000)
    
    for guest in guests:
        if isinstance(guest['created_at'], str):
            guest['created_at'] = datetime.fromisoformat(guest['created_at'])
    
    return guests

@api_router.put("/guests/{guest_id}", response_model=Guest)
async def update_guest(guest_id: str, guest_data: GuestUpdate, user_id: str = Depends(get_current_user)):
    guest = await db.guests.find_one({"id": guest_id}, {"_id": 0})
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    
    wedding = await db.weddings.find_one({"id": guest['wedding_id'], "user_id": user_id}, {"_id": 0})
    if not wedding:
        raise HTTPException(status_code=404, detail="Unauthorized")
    
    update_data = {k: v for k, v in guest_data.model_dump().items() if v is not None}
    if update_data:
        await db.guests.update_one({"id": guest_id}, {"$set": update_data})
    
    updated_guest = await db.guests.find_one({"id": guest_id}, {"_id": 0})
    if isinstance(updated_guest['created_at'], str):
        updated_guest['created_at'] = datetime.fromisoformat(updated_guest['created_at'])
    
    return Guest(**updated_guest)

@api_router.delete("/guests/{guest_id}")
async def delete_guest(guest_id: str, user_id: str = Depends(get_current_user)):
    guest = await db.guests.find_one({"id": guest_id}, {"_id": 0})
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    
    wedding = await db.weddings.find_one({"id": guest['wedding_id'], "user_id": user_id}, {"_id": 0})
    if not wedding:
        raise HTTPException(status_code=404, detail="Unauthorized")
    
    await db.guests.delete_one({"id": guest_id})
    return {"message": "Guest deleted"}

# Vendor routes
@api_router.post("/vendors", response_model=Vendor)
async def create_vendor(vendor_data: VendorCreate, user_id: str = Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": vendor_data.wedding_id, "user_id": user_id}, {"_id": 0})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    
    vendor = Vendor(**vendor_data.model_dump())
    vendor_dict = vendor.model_dump()
    vendor_dict['created_at'] = vendor_dict['created_at'].isoformat()
    
    await db.vendors.insert_one(vendor_dict)
    return vendor

@api_router.get("/vendors/{wedding_id}", response_model=List[Vendor])
async def get_vendors(wedding_id: str, user_id: str = Depends(get_current_user)):
    wedding = await db.weddings.find_one({"id": wedding_id, "user_id": user_id}, {"_id": 0})
    if not wedding:
        raise HTTPException(status_code=404, detail="Wedding not found")
    
    vendors = await db.vendors.find({"wedding_id": wedding_id}, {"_id": 0}).to_list(1000)
    
    for vendor in vendors:
        if isinstance(vendor['created_at'], str):
            vendor['created_at'] = datetime.fromisoformat(vendor['created_at'])
    
    return vendors

@api_router.put("/vendors/{vendor_id}", response_model=Vendor)
async def update_vendor(vendor_id: str, vendor_data: VendorUpdate, user_id: str = Depends(get_current_user)):
    vendor = await db.vendors.find_one({"id": vendor_id}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    wedding = await db.weddings.find_one({"id": vendor['wedding_id'], "user_id": user_id}, {"_id": 0})
    if not wedding:
        raise HTTPException(status_code=404, detail="Unauthorized")
    
    update_data = {k: v for k, v in vendor_data.model_dump().items() if v is not None}
    if update_data:
        await db.vendors.update_one({"id": vendor_id}, {"$set": update_data})
    
    updated_vendor = await db.vendors.find_one({"id": vendor_id}, {"_id": 0})
    if isinstance(updated_vendor['created_at'], str):
        updated_vendor['created_at'] = datetime.fromisoformat(updated_vendor['created_at'])
    
    return Vendor(**updated_vendor)

@api_router.delete("/vendors/{vendor_id}")
async def delete_vendor(vendor_id: str, user_id: str = Depends(get_current_user)):
    vendor = await db.vendors.find_one({"id": vendor_id}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    wedding = await db.weddings.find_one({"id": vendor['wedding_id'], "user_id": user_id}, {"_id": 0})
    if not wedding:
        raise HTTPException(status_code=404, detail="Unauthorized")
    
    await db.vendors.delete_one({"id": vendor_id})
    return {"message": "Vendor deleted"}

# AI-powered insights
@api_router.post("/ai/insights")
async def get_ai_insights(request: AIRequest, user_id: str = Depends(get_current_user)):
    try:
        system_prompt = "You are an expert luxury wedding planner assistant. Provide elegant, sophisticated insights and suggestions."
        
        llm = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"wedding-ai-{user_id}",
            system_message=system_prompt
        ).with_model("openai", "gpt-4o")
        
        user_message = UserMessage(text=request.prompt)
        response_text = await llm.send_message(user_message)
        
        return {"insight": response_text}
    except Exception as e:
        logging.error(f"AI insight error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

# RSVP Intelligence Agent
@api_router.post("/rsvp/analyze")
async def analyze_rsvp_message(request: RSVPAnalysisRequest, user_id: str = Depends(get_current_user)):
    try:
        wedding = await db.weddings.find_one({"id": request.wedding_id, "user_id": user_id}, {"_id": 0})
        if not wedding:
            raise HTTPException(status_code=404, detail="Wedding not found")
        
        system_prompt = """You are an expert RSVP coordinator for luxury destination weddings. 
Analyze WhatsApp messages from guests and extract structured RSVP information.

RSVP Stages:
1. Introduction Message
2. Invite Sent
3. RSVP Follow-up
4. Travel Details Collection
5. Reminder
6. Final Confirmation
7. Arrival Message
8. Function Reminder

Return a JSON object with these exact fields:
{
  "guest_name": "Full name extracted from message",
  "rsvp_status": "Attending" | "Not Attending" | "Pending",
  "number_of_guests": number or null,
  "travel_details_provided": true/false,
  "arrival_date": "YYYY-MM-DD or null",
  "arrival_time": "HH:MM or null",
  "flight_train_details": "Flight/train number or null",
  "hotel_required": "Yes" | "No" | "Unknown",
  "pickup_required": "Yes" | "No" | "Unknown",
  "special_requests": "Any special dietary/accessibility needs or null",
  "missing_information": ["list", "of", "missing", "fields"],
  "current_stage": "Stage number and name",
  "recommended_action": "Specific next step for coordinator",
  "confidence_score": 0.0 to 1.0
}

Be thorough in extracting information even if implied. Infer context appropriately."""

        prompt = f"""Analyze this WhatsApp message from a wedding guest:

MESSAGE:
{request.message}

WEDDING CONTEXT:
- Wedding: {wedding['title']}
- Date: {wedding['wedding_date']}
- Location: {wedding['location']}

Extract all RSVP information and determine the current stage and recommended next action."""

        llm = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"rsvp-analysis-{user_id}",
            system_message=system_prompt
        ).with_model("openai", "gpt-4o")
        
        user_message = UserMessage(text=prompt)
        response_text = await llm.send_message(user_message)
        
        # Parse JSON response
        import json
        analysis_data = json.loads(response_text)
        
        # Format for Google Sheets
        sheet_row = f"{analysis_data['guest_name']}\t{analysis_data['rsvp_status']}\t{analysis_data.get('number_of_guests', '')}\t{analysis_data.get('arrival_date', '')}\t{analysis_data.get('arrival_time', '')}\t{analysis_data.get('flight_train_details', '')}\t{analysis_data['hotel_required']}\t{analysis_data['pickup_required']}\t{analysis_data.get('special_requests', '')}"
        
        analysis_data['sheet_row_format'] = sheet_row
        
        # Store analysis for audit
        analysis_record = {
            "id": str(uuid.uuid4()),
            "wedding_id": request.wedding_id,
            "user_id": user_id,
            "message": request.message,
            "analysis": analysis_data,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.rsvp_analyses.insert_one(analysis_record)
        
        return analysis_data
        
    except json.JSONDecodeError as e:
        logging.error(f"RSVP analysis JSON error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to parse AI response")
    except Exception as e:
        logging.error(f"RSVP analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@api_router.post("/rsvp/update-guest")
async def update_guest_from_analysis(
    wedding_id: str,
    guest_id: str,
    analysis_data: dict,
    user_id: str = Depends(get_current_user)
):
    try:
        guest = await db.guests.find_one({"id": guest_id, "wedding_id": wedding_id}, {"_id": 0})
        if not guest:
            raise HTTPException(status_code=404, detail="Guest not found")
        
        wedding = await db.weddings.find_one({"id": wedding_id, "user_id": user_id}, {"_id": 0})
        if not wedding:
            raise HTTPException(status_code=404, detail="Unauthorized")
        
        # Map analysis data to guest fields
        update_fields = {}
        if analysis_data.get('rsvp_status'):
            status_map = {"Attending": "confirmed", "Not Attending": "declined", "Pending": "pending"}
            update_fields['rsvp_status'] = status_map.get(analysis_data['rsvp_status'], 'pending')
        
        if analysis_data.get('number_of_guests'):
            update_fields['guest_count'] = int(analysis_data['number_of_guests'])
        
        if analysis_data.get('arrival_date'):
            update_fields['arrival_date'] = analysis_data['arrival_date']
        
        if analysis_data.get('arrival_time'):
            update_fields['arrival_time'] = analysis_data['arrival_time']
        
        if analysis_data.get('flight_train_details'):
            update_fields['flight_number'] = analysis_data['flight_train_details']
        
        if analysis_data.get('hotel_required') == 'Yes':
            update_fields['hotel_name'] = 'TBD - Required'
        
        if analysis_data.get('pickup_required') == 'Yes':
            update_fields['pickup_required'] = True
            if analysis_data.get('arrival_time'):
                update_fields['pickup_time'] = analysis_data['arrival_time']
        
        if analysis_data.get('special_requests'):
            existing_notes = guest.get('notes', '')
            new_notes = f"{existing_notes}\nSpecial Requests: {analysis_data['special_requests']}".strip()
            update_fields['notes'] = new_notes
        
        if update_fields:
            await db.guests.update_one({"id": guest_id}, {"$set": update_fields})
        
        return {"message": "Guest updated successfully", "updated_fields": list(update_fields.keys())}
        
    except Exception as e:
        logging.error(f"Update guest from analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Update failed: {str(e)}")

@api_router.get("/rsvp/follow-ups/{wedding_id}")
async def get_follow_up_guests(wedding_id: str, user_id: str = Depends(get_current_user)):
    try:
        wedding = await db.weddings.find_one({"id": wedding_id, "user_id": user_id}, {"_id": 0})
        if not wedding:
            raise HTTPException(status_code=404, detail="Wedding not found")
        
        guests = await db.guests.find({"wedding_id": wedding_id}, {"_id": 0}).to_list(1000)
        
        # Analyze each guest for follow-up needs
        follow_ups = []
        now = datetime.now(timezone.utc)
        
        for guest in guests:
            guest_created = guest.get('created_at')
            if isinstance(guest_created, str):
                guest_created = datetime.fromisoformat(guest_created)
            
            days_since_created = (now - guest_created).days
            
            priority = "low"
            reason = ""
            suggested_action = ""
            
            # Determine follow-up priority
            if guest['rsvp_status'] == 'pending':
                if days_since_created >= 3:
                    priority = "high"
                    reason = f"No RSVP response for {days_since_created} days"
                    suggested_action = "Send RSVP reminder"
                elif days_since_created >= 1:
                    priority = "medium"
                    reason = f"Awaiting RSVP ({days_since_created} days)"
                    suggested_action = "Follow up on RSVP"
            
            elif guest['rsvp_status'] == 'confirmed':
                missing_info = []
                if not guest.get('flight_number') and not guest.get('arrival_date'):
                    missing_info.append("travel details")
                if not guest.get('hotel_name'):
                    missing_info.append("hotel accommodation")
                if guest.get('flight_number') and not guest.get('pickup_required'):
                    missing_info.append("pickup preference")
                
                if missing_info and days_since_created >= 2:
                    priority = "medium"
                    reason = f"Missing: {', '.join(missing_info)}"
                    suggested_action = f"Request {missing_info[0]}"
            
            if priority != "low":
                follow_ups.append({
                    "guest_id": guest['id'],
                    "guest_name": guest['name'],
                    "email": guest.get('email'),
                    "phone": guest.get('phone'),
                    "rsvp_status": guest['rsvp_status'],
                    "days_since_added": days_since_created,
                    "priority": priority,
                    "reason": reason,
                    "suggested_action": suggested_action,
                    "missing_info": []
                })
        
        # Sort by priority
        priority_order = {"high": 0, "medium": 1, "low": 2}
        follow_ups.sort(key=lambda x: (priority_order[x['priority']], -x['days_since_added']))
        
        return {
            "follow_ups": follow_ups,
            "summary": {
                "high_priority": len([f for f in follow_ups if f['priority'] == 'high']),
                "medium_priority": len([f for f in follow_ups if f['priority'] == 'medium']),
                "total": len(follow_ups)
            }
        }
        
    except Exception as e:
        logging.error(f"Follow-up analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Follow-up analysis failed: {str(e)}")

# RSVP Control Tower
@api_router.get("/rsvp/control-tower/{wedding_id}")
async def get_control_tower_data(wedding_id: str, user_id: str = Depends(get_current_user)):
    try:
        wedding = await db.weddings.find_one({"id": wedding_id, "user_id": user_id}, {"_id": 0})
        if not wedding:
            raise HTTPException(status_code=404, detail="Wedding not found")
        
        guests = await db.guests.find({"wedding_id": wedding_id}, {"_id": 0}).to_list(1000)
        
        now = datetime.now(timezone.utc)
        
        # Calculate summary statistics
        total_guests = len(guests)
        total_people = sum(g.get('guest_count', 1) for g in guests)
        confirmed = len([g for g in guests if g['rsvp_status'] == 'confirmed'])
        awaiting_response = len([g for g in guests if g['rsvp_status'] == 'pending'])
        not_attending = len([g for g in guests if g['rsvp_status'] == 'declined'])
        
        travel_pending = len([g for g in guests if g['rsvp_status'] == 'confirmed' and not g.get('arrival_date')])
        pickups_required = len([g for g in guests if g.get('pickup_required', False)])
        
        # Message Queue categorization
        message_queue = {
            "new_messages": [],
            "awaiting_reply": [],
            "follow_ups_required": [],
            "travel_details_missing": []
        }
        
        # Operational alerts
        alerts = []
        
        # Guest operations with AI next actions
        guest_operations = []
        arrival_timeline = []
        
        for guest in guests:
            guest_created = guest.get('created_at')
            if isinstance(guest_created, str):
                guest_created = datetime.fromisoformat(guest_created)
            
            days_since_created = (now - guest_created).days
            hours_since_created = (now - guest_created).total_seconds() / 3600
            
            # Categorize into message queue
            if guest['rsvp_status'] == 'pending':
                if days_since_created < 1:
                    message_queue['new_messages'].append({
                        "guest_id": guest['id'],
                        "guest_name": guest['name'],
                        "phone": guest.get('phone'),
                        "last_message": "RSVP invitation sent",
                        "timestamp": guest_created.isoformat(),
                        "status": "New"
                    })
                elif days_since_created >= 3:
                    message_queue['follow_ups_required'].append({
                        "guest_id": guest['id'],
                        "guest_name": guest['name'],
                        "phone": guest.get('phone'),
                        "last_message": f"No response for {days_since_created} days",
                        "timestamp": guest_created.isoformat(),
                        "status": "Urgent"
                    })
                    
                    # Alert: No response after 3 days
                    alerts.append({
                        "type": "warning",
                        "guest_name": guest['name'],
                        "message": f"{guest['name']} - No RSVP response for {days_since_created} days",
                        "priority": "high"
                    })
                else:
                    message_queue['awaiting_reply'].append({
                        "guest_id": guest['id'],
                        "guest_name": guest['name'],
                        "phone": guest.get('phone'),
                        "last_message": f"Awaiting RSVP",
                        "timestamp": guest_created.isoformat(),
                        "status": "Pending"
                    })
            
            elif guest['rsvp_status'] == 'confirmed':
                if not guest.get('arrival_date') or not guest.get('flight_number'):
                    message_queue['travel_details_missing'].append({
                        "guest_id": guest['id'],
                        "guest_name": guest['name'],
                        "phone": guest.get('phone'),
                        "last_message": "Confirmed - needs travel details",
                        "timestamp": guest_created.isoformat(),
                        "status": "Action Required"
                    })
                    
                    if days_since_created >= 2:
                        alerts.append({
                            "type": "info",
                            "guest_name": guest['name'],
                            "message": f"{guest['name']} confirmed but missing travel details",
                            "priority": "medium"
                        })
            
            # Generate AI next action
            next_action = "No action needed"
            if guest['rsvp_status'] == 'pending':
                if days_since_created >= 3:
                    next_action = "🔴 Send urgent RSVP reminder"
                elif days_since_created >= 1:
                    next_action = "🟡 Follow up on RSVP"
                else:
                    next_action = "⏳ Wait for response"
            elif guest['rsvp_status'] == 'confirmed':
                missing = []
                if not guest.get('arrival_date'):
                    missing.append("arrival date")
                if not guest.get('flight_number'):
                    missing.append("flight details")
                if not guest.get('hotel_name'):
                    missing.append("hotel preference")
                if guest.get('flight_number') and not guest.get('pickup_required'):
                    missing.append("pickup confirmation")
                
                if missing:
                    next_action = f"📋 Request: {', '.join(missing[:2])}"
                else:
                    next_action = "✅ All details complete"
            elif guest['rsvp_status'] == 'declined':
                next_action = "❌ Not attending"
            
            # Guest operations row
            guest_operations.append({
                "guest_id": guest['id'],
                "guest_name": guest['name'],
                "family_side": guest.get('notes', '').split('Side:')[-1].strip() if 'Side:' in guest.get('notes', '') else "N/A",
                "phone": guest.get('phone', 'N/A'),
                "rsvp_status": guest['rsvp_status'],
                "guest_count": guest.get('guest_count', 1),
                "arrival_date": guest.get('arrival_date', 'TBD'),
                "arrival_time": guest.get('arrival_time', 'TBD'),
                "flight_details": guest.get('flight_number', 'TBD'),
                "hotel_required": "Yes" if guest.get('hotel_name') else "Unknown",
                "pickup_required": "Yes" if guest.get('pickup_required') else "No",
                "notes": guest.get('notes', ''),
                "next_action": next_action,
                "days_since_added": days_since_created
            })
            
            # Arrival timeline
            if guest.get('arrival_date') and guest.get('arrival_time'):
                arrival_timeline.append({
                    "guest_name": guest['name'],
                    "arrival_date": guest['arrival_date'],
                    "arrival_time": guest['arrival_time'],
                    "flight_details": guest.get('flight_number', 'N/A'),
                    "guest_count": guest.get('guest_count', 1),
                    "pickup_required": guest.get('pickup_required', False)
                })
        
        # Sort arrival timeline
        arrival_timeline.sort(key=lambda x: (x['arrival_date'], x['arrival_time']))
        
        return {
            "summary": {
                "total_guests": total_guests,
                "total_people": total_people,
                "rsvp_confirmed": confirmed,
                "awaiting_response": awaiting_response,
                "not_attending": not_attending,
                "travel_pending": travel_pending,
                "pickups_required": pickups_required
            },
            "message_queue": message_queue,
            "guest_operations": guest_operations,
            "alerts": sorted(alerts, key=lambda x: {"high": 0, "medium": 1, "low": 2}[x['priority']]),
            "arrival_timeline": arrival_timeline
        }
        
    except Exception as e:
        logging.error(f"Control tower error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Control tower failed: {str(e)}")

@api_router.post("/rsvp/risk-detection/{wedding_id}")
async def detect_guest_risks(wedding_id: str, user_id: str = Depends(get_current_user)):
    try:
        wedding = await db.weddings.find_one({"id": wedding_id, "user_id": user_id}, {"_id": 0})
        if not wedding:
            raise HTTPException(status_code=404, detail="Wedding not found")
        
        guests = await db.guests.find({"wedding_id": wedding_id}, {"_id": 0}).to_list(1000)
        
        system_prompt = """You are an expert wedding operations analyst specializing in guest risk detection.
Analyze guest RSVP patterns and identify potential risks such as:
- Likely to cancel or not show up
- Missing critical information close to wedding date
- Communication issues (not responding)
- Special needs not adequately addressed
- Travel complications

Return risk assessment in JSON format:
{
  "risk_level": "high" | "medium" | "low",
  "risk_factors": ["list of specific risk factors"],
  "confidence": 0.0 to 1.0,
  "recommended_intervention": "specific action to mitigate risk"
}"""

        risk_assessments = []
        now = datetime.now(timezone.utc)
        
        for guest in guests:
            # Only analyze guests who need attention
            if guest['rsvp_status'] == 'declined':
                continue
                
            guest_created = guest.get('created_at')
            if isinstance(guest_created, str):
                guest_created = datetime.fromisoformat(guest_created)
            
            days_since_created = (now - guest_created).days
            
            # Quick risk scoring without AI for performance
            risk_level = "low"
            risk_factors = []
            recommended_intervention = "Continue monitoring"
            
            if guest['rsvp_status'] == 'pending' and days_since_created >= 5:
                risk_level = "high"
                risk_factors.append(f"No RSVP response for {days_since_created} days")
                recommended_intervention = "Urgent: Call guest directly"
            elif guest['rsvp_status'] == 'pending' and days_since_created >= 3:
                risk_level = "medium"
                risk_factors.append("RSVP overdue")
                recommended_intervention = "Send reminder message"
            
            if guest['rsvp_status'] == 'confirmed':
                if not guest.get('phone') and not guest.get('email'):
                    risk_level = "high" if risk_level != "high" else "high"
                    risk_factors.append("No contact information")
                    recommended_intervention = "Obtain contact details urgently"
                
                if not guest.get('arrival_date') and days_since_created >= 3:
                    if risk_level == "low":
                        risk_level = "medium"
                    risk_factors.append("Travel details missing")
                    recommended_intervention = "Request travel information"
                
                if guest.get('special_requests') or 'dietary' in guest.get('notes', '').lower():
                    risk_factors.append("Has special requirements - needs attention")
            
            if len(risk_factors) > 0:
                risk_assessments.append({
                    "guest_id": guest['id'],
                    "guest_name": guest['name'],
                    "risk_level": risk_level,
                    "risk_factors": risk_factors,
                    "confidence": 0.85,
                    "recommended_intervention": recommended_intervention
                })
        
        # Sort by risk level
        risk_order = {"high": 0, "medium": 1, "low": 2}
        risk_assessments.sort(key=lambda x: risk_order[x['risk_level']])
        
        return {
            "risk_assessments": risk_assessments,
            "summary": {
                "high_risk": len([r for r in risk_assessments if r['risk_level'] == 'high']),
                "medium_risk": len([r for r in risk_assessments if r['risk_level'] == 'medium']),
                "low_risk": len([r for r in risk_assessments if r['risk_level'] == 'low']),
                "total": len(risk_assessments)
            }
        }
        
    except Exception as e:
        logging.error(f"Risk detection error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Risk detection failed: {str(e)}")

# AI Reply Generator
@api_router.post("/rsvp/generate-reply")
async def generate_whatsapp_reply(request: AIReplyRequest, user_id: str = Depends(get_current_user)):
    try:
        analysis = request.analysis
        missing_info = request.missing_info or []
        
        system_prompt = """You are a luxury wedding RSVP coordinator for PSPL. 
Generate warm, professional WhatsApp replies based on RSVP analysis.
Use elegant language appropriate for luxury destination weddings.
Keep replies concise but personable.
Always address the guest by name.
"""

        # Build context for reply
        context = f"""Guest: {request.guest_name}
RSVP Status: {analysis.get('rsvp_status', 'Unknown')}
Current Stage: {analysis.get('current_stage', 'Unknown')}
Missing Information: {', '.join(missing_info) if missing_info else 'None'}

Generate an appropriate WhatsApp reply."""

        if analysis.get('rsvp_status') == 'Pending':
            context += "\n\nThis is a follow-up for RSVP confirmation."
        elif missing_info:
            context += f"\n\nRequest the following information: {', '.join(missing_info[:2])}"
        elif analysis.get('rsvp_status') == 'Attending':
            context += "\n\nConfirm their attendance and thank them."
        
        llm = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"reply-gen-{user_id}",
            system_message=system_prompt
        ).with_model("openai", "gpt-4o")
        
        user_message = UserMessage(text=context)
        reply = await llm.send_message(user_message)
        
        return {"suggested_reply": reply}
        
    except Exception as e:
        logging.error(f"Reply generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Reply generation failed: {str(e)}")

# Bulk Guest Import
@api_router.post("/guests/bulk-import")
async def bulk_import_guests(import_data: BulkGuestImport, user_id: str = Depends(get_current_user)):
    try:
        wedding = await db.weddings.find_one({"id": import_data.wedding_id, "user_id": user_id}, {"_id": 0})
        if not wedding:
            raise HTTPException(status_code=404, detail="Wedding not found")
        
        imported = 0
        skipped = 0
        errors = []
        
        for guest_data in import_data.guests:
            try:
                # Validate required fields
                if not guest_data.get('name'):
                    skipped += 1
                    errors.append(f"Row skipped: Missing name")
                    continue
                
                # Create guest
                guest = Guest(
                    wedding_id=import_data.wedding_id,
                    name=guest_data.get('name'),
                    email=guest_data.get('email'),
                    phone=guest_data.get('phone'),
                    rsvp_status=guest_data.get('rsvp_status', 'pending').lower(),
                    guest_count=int(guest_data.get('guest_count', 1)),
                    notes=guest_data.get('notes', '')
                )
                
                guest_dict = guest.model_dump()
                guest_dict['created_at'] = guest_dict['created_at'].isoformat()
                
                await db.guests.insert_one(guest_dict)
                imported += 1
                
            except Exception as e:
                skipped += 1
                errors.append(f"Error importing {guest_data.get('name', 'Unknown')}: {str(e)}")
        
        return {
            "imported": imported,
            "skipped": skipped,
            "total": len(import_data.guests),
            "errors": errors[:10]
        }
        
    except Exception as e:
        logging.error(f"Bulk import error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Bulk import failed: {str(e)}")

# RSVP Analytics
@api_router.get("/rsvp/analytics/{wedding_id}")
async def get_rsvp_analytics(wedding_id: str, user_id: str = Depends(get_current_user)):
    try:
        wedding = await db.weddings.find_one({"id": wedding_id, "user_id": user_id}, {"_id": 0})
        if not wedding:
            raise HTTPException(status_code=404, detail="Wedding not found")
        
        guests = await db.guests.find({"wedding_id": wedding_id}, {"_id": 0}).to_list(1000)
        now = datetime.now(timezone.utc)
        
        # Calculate metrics
        total_guests = len(guests)
        confirmed = len([g for g in guests if g['rsvp_status'] == 'confirmed'])
        pending = len([g for g in guests if g['rsvp_status'] == 'pending'])
        declined = len([g for g in guests if g['rsvp_status'] == 'declined'])
        
        response_rate = (confirmed + declined) / total_guests * 100 if total_guests > 0 else 0
        confirmation_rate = confirmed / total_guests * 100 if total_guests > 0 else 0
        
        # Travel details completion
        confirmed_with_travel = len([g for g in guests if g['rsvp_status'] == 'confirmed' and g.get('arrival_date')])
        travel_completion = confirmed_with_travel / confirmed * 100 if confirmed > 0 else 0
        
        # Response time analysis
        response_times = []
        for guest in guests:
            if guest['rsvp_status'] != 'pending':
                created = guest.get('created_at')
                if isinstance(created, str):
                    created = datetime.fromisoformat(created)
                response_times.append((now - created).days)
        
        avg_response_time = sum(response_times) / len(response_times) if response_times else 0
        
        # RSVP trend (by day)
        rsvp_by_day = {}
        for guest in guests:
            if guest['rsvp_status'] != 'pending':
                created = guest.get('created_at')
                if isinstance(created, str):
                    created = datetime.fromisoformat(created)
                day = created.strftime('%Y-%m-%d')
                rsvp_by_day[day] = rsvp_by_day.get(day, 0) + 1
        
        # Arrival distribution
        arrival_distribution = {}
        for guest in guests:
            if guest.get('arrival_date'):
                date = guest['arrival_date']
                arrival_distribution[date] = arrival_distribution.get(date, 0) + guest.get('guest_count', 1)
        
        return {
            "summary": {
                "total_guests": total_guests,
                "confirmed": confirmed,
                "pending": pending,
                "declined": declined,
                "response_rate": round(response_rate, 1),
                "confirmation_rate": round(confirmation_rate, 1),
                "travel_completion": round(travel_completion, 1),
                "avg_response_days": round(avg_response_time, 1)
            },
            "rsvp_trend": sorted(rsvp_by_day.items()),
            "arrival_distribution": sorted(arrival_distribution.items()),
            "status_breakdown": {
                "confirmed": confirmed,
                "pending": pending,
                "declined": declined
            }
        }
        
    except Exception as e:
        logging.error(f"Analytics error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analytics failed: {str(e)}")

# Communication Log
@api_router.post("/rsvp/communication-log")
async def add_communication_log(log: CommunicationLog, user_id: str = Depends(get_current_user)):
    try:
        log_dict = log.model_dump()
        log_dict['timestamp'] = log_dict['timestamp'].isoformat()
        await db.communication_logs.insert_one(log_dict)
        return {"message": "Log added successfully"}
    except Exception as e:
        logging.error(f"Communication log error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to add log: {str(e)}")

@api_router.get("/rsvp/communication-log/{guest_id}")
async def get_communication_log(guest_id: str, user_id: str = Depends(get_current_user)):
    try:
        logs = await db.communication_logs.find({"guest_id": guest_id}, {"_id": 0}).sort("timestamp", -1).to_list(100)
        
        for log in logs:
            if isinstance(log['timestamp'], str):
                log['timestamp'] = datetime.fromisoformat(log['timestamp'])
        
        return {"logs": logs}
    except Exception as e:
        logging.error(f"Get communication log error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get logs: {str(e)}")

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()