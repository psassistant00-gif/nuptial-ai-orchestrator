# Nuptial AI Orchestrator - Setup Guide

A luxury destination wedding planner CRM system with 2-day event management, guest tracking, vendor coordination, and Telegram automation.

## Features Implemented

### Core CRM Features
✅ **2-Day Event Structure** - 8 modular events across Day 1 & Day 2
✅ **Guest Management** - RSVP tracking, dietary preferences, family sizes
✅ **Vendor Directory** - Categories, status tracking, contact management
✅ **Task Management** - Priority levels, due dates, status tracking
✅ **Budget Tracker** - Cost estimation, payment tracking, progress visualization
✅ **File Management** - Document upload, categorization (contracts, photos, designs)

### Advanced Features
✅ **Telegram Integration** - Automated messaging with templates
✅ **Admin Panel** - Calendar view, project status, alerts
✅ **Dashboard Cards** - Real-time statistics and overview
✅ **Indian Wedding Focus** - Haldi, Sangeet, Gala dinner events
✅ **Luxury Design** - Blush, ivory, gold theme with responsive layout

### Technical Stack
- **Frontend**: React + TailwindCSS + Wouter routing
- **Backend**: Node.js + Express + TypeScript
- **Database**: Supabase (PostgreSQL)
- **Messaging**: Telegram Bot API
- **State Management**: TanStack Query
- **UI Components**: Radix UI + shadcn/ui

## Quick Start

### 1. Database Setup (Supabase)
1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Go to project settings → Database
4. Copy the connection string from "Connection pooling"
5. Replace `[YOUR-PASSWORD]` with your database password

### 2. Telegram Bot Setup (Optional)
1. Message [@BotFather](https://t.me/botfather) on Telegram
2. Create new bot: `/newbot`
3. Choose bot name and username
4. Copy the bot token provided

### 3. Environment Variables
Add these secrets in Replit or create `.env` file:

```bash
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@[HOST]/postgres?pgbouncer=true
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
```

### 4. Start Application
```bash
npm run dev
```

## Login Credentials
- **Username**: priya.sharma
- **Password**: password123
- **Role**: Planner

## Application Structure

### Pages
- **Dashboard** (`/`) - Main wedding overview with timeline, guests, vendors
- **Admin Panel** (`/admin`) - Calendar view, budget tracker, project status

### Key Components

#### Dashboard Features
- Wedding overview cards (guests, events, vendors, tasks)
- Interactive 2-day event timeline
- Guest management with RSVP status
- Vendor directory with categories
- Task checklist with priorities
- Budget tracker with payment progress

#### Admin Panel Features
- Monthly calendar with wedding dates highlighted
- Task deadlines visualization
- Budget overview and payment tracking
- Project status and alerts
- Upcoming events timeline

#### Telegram Integration
- Automated message templates
- Save-the-date notifications
- RSVP reminders
- Wedding updates
- Guest confirmation messages

## Indian Wedding Events Structure

### Day 1 Events
1. **Welcome Lunch** (12:00 PM - 2:00 PM)
2. **High Tea** (4:00 PM - 6:00 PM)
3. **Sangeet & Cocktail** (7:00 PM - 11:00 PM)
4. **Semi-Gala Dinner** (8:30 PM - 11:30 PM)

### Day 2 Events
1. **Haldi Ceremony** (10:00 AM - 12:00 PM)
2. **Lunch during Haldi** (12:30 PM - 2:30 PM)
3. **High Tea** (4:00 PM - 6:00 PM)
4. **Gala Wedding Dinner** (7:00 PM - 12:00 AM)

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Wedding Management
- `GET /api/weddings` - List all weddings
- `GET /api/weddings/:id` - Get wedding details
- `POST /api/weddings` - Create new wedding
- `PATCH /api/weddings/:id` - Update wedding

### Event Management
- `GET /api/weddings/:weddingId/events` - List wedding events
- `POST /api/weddings/:weddingId/events` - Create event
- `PATCH /api/events/:id` - Update event

### Guest Management
- `GET /api/weddings/:weddingId/guests` - List wedding guests
- `POST /api/weddings/:weddingId/guests` - Add guest
- `PATCH /api/guests/:id` - Update guest
- `DELETE /api/guests/:id` - Remove guest

### Vendor Management
- `GET /api/vendors` - List all vendors
- `GET /api/weddings/:weddingId/vendors` - List wedding vendors
- `POST /api/vendors` - Add vendor
- `PATCH /api/vendors/:id` - Update vendor

### Task Management
- `GET /api/weddings/:weddingId/tasks` - List wedding tasks
- `POST /api/weddings/:weddingId/tasks` - Create task
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Budget Management
- `GET /api/weddings/:weddingId/budget` - Get budget items
- `POST /api/weddings/:weddingId/budget` - Add budget item

### Telegram Integration
- `POST /api/telegram/send` - Send messages to guests
- `GET /api/telegram/templates` - Get message templates

## Telegram Bot Commands

The bot supports automated messaging for:

### Message Types
- **save_date** - Initial wedding announcements
- **reminder** - RSVP and deadline reminders  
- **confirmation** - Attendance confirmations
- **update** - General wedding updates

### Template Variables
- `{guest_name}` - Guest's name
- `{groom_name}` - Groom's name
- `{bride_name}` - Bride's name
- `{wedding_dates}` - Wedding date range
- `{venue}` - Wedding venue

## Sample Data

The application comes with pre-populated sample data:

### Sample Wedding
- **Couple**: Rajesh & Meera
- **Venue**: Grand Palace Resort, Udaipur
- **Dates**: March 15-16, 2024
- **Guests**: 247 total

### Sample Vendors
- Royal Caterers Ltd. (Catering)
- Elegant Events Co. (Decoration)
- Moments Studio (Photography)
- DJ Rhythms (Music)

### Sample Budget Items
- Venue booking: ₹5,00,000
- Catering: ₹3,00,000
- Decoration: ₹1,50,000
- Photography: ₹80,000

## Customization

### Adding New Event Types
1. Update `events` table in schema
2. Add event to sample data in storage
3. Update timeline component styling

### Custom Message Templates
1. Modify `telegramTemplates` in database
2. Update template variables in service
3. Add new message types in API

### Theme Customization
Colors are defined in `client/src/index.css`:
- Primary: Rose/Pink tones
- Secondary: Gold accents
- Background: Blush/Ivory
- All colors follow luxury wedding aesthetic

## Deployment

### Replit Deployment
1. Click "Deploy" button in Replit
2. Configure custom domain (optional)
3. Set environment variables in deployment settings

### Manual Deployment
1. Build the application: `npm run build`
2. Deploy backend to your hosting service
3. Deploy frontend to static hosting
4. Configure environment variables

## Support

For setup assistance or customization requests:
1. Check application logs in console
2. Verify database connection
3. Confirm Telegram bot token is valid
4. Ensure all environment variables are set

## Future Enhancements

Planned features for Phase 2:
- WhatsApp Business API integration
- Payment gateway integration
- Google Calendar sync
- Mobile app (React Native)
- Multi-wedding management
- Vendor portal access
- Guest self-service portal