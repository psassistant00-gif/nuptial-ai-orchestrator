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