# Nuptial AI Orchestrator

## Overview

A luxury destination wedding planner CRM system designed for managing 2-day Indian wedding events with comprehensive guest tracking, vendor coordination, and automated messaging capabilities. The system focuses on premium wedding planning with features tailored for traditional Indian ceremonies including Haldi, Mehendi, Sangeet, and Wedding events.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **Styling**: TailwindCSS with custom luxury wedding theme (blush, ivory, gold)
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **State Management**: TanStack Query for server state management
- **Build Tool**: Vite with custom configuration for development and production

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with comprehensive CRUD operations
- **Session Management**: Express sessions with PostgreSQL store
- **File Structure**: Modular separation of routes, storage, and services

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Supabase
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Schema Design**: Normalized relational structure with UUID primary keys and proper foreign key relationships
- **Migration Strategy**: Direct SQL execution for schema updates with generated columns for calculated fields

## Key Components

### Core CRM Features
1. **2-Day Event Structure**: Modular 8-event system across Day 1 & Day 2
2. **Guest Management**: RSVP tracking, dietary preferences, family size management
3. **Vendor Directory**: Categorized vendor management with status tracking
4. **Task Management**: Priority-based task system with due dates and status tracking
5. **Budget Tracker**: Cost estimation, payment tracking, and progress visualization
6. **File Management**: Document upload and categorization system

### Advanced Features
1. **Pink Priority View**: Color-coded urgency system for critical tasks
2. **Daily Digest Card**: Role-specific dashboard with real-time metrics
3. **Analytics Panel**: Comprehensive charts and performance metrics using Recharts
4. **Event Tags**: Color-coded event categorization with Indian wedding themes
5. **WhatsApp Reporting**: Automated weekly report generation
6. **Telegram Integration**: Template-based messaging system

### Authentication & Authorization
- Simple username/password authentication stored in localStorage
- Role-based access control with 6 distinct roles: admin, planner, finance, viewer, client, vendor
- Granular permission system with 16 specific permissions (canViewDashboard, canEditLeads, etc.)
- Event-based access control with assigned_events array for user-specific event access
- Custom permission overrides via permissions JSONB column
- Session-based authentication for API endpoints
- PermissionGate and RoleGate components for UI access control

## Data Flow

### Client-Server Communication
1. **API Layer**: RESTful endpoints for all CRUD operations
2. **Error Handling**: Comprehensive error handling with user-friendly messages
3. **Data Validation**: Zod schema validation on both client and server
4. **Real-time Updates**: TanStack Query for automatic data synchronization

### Database Schema Structure
- **Users**: Authentication and role management
- **Weddings**: Core wedding information with planner/client relationships
- **Events**: Modular event system linked to weddings
- **Guests**: Comprehensive guest information with RSVP tracking
- **Vendors**: Vendor directory with wedding associations
- **Tasks**: Task management with priority and status tracking
- **Files**: Document management system
- **Leads Pipeline**: Sales funnel with UUID IDs, stages (New, Call Booked, Proposal Sent, Follow-Up, Won, Lost)
- **P&L Entries**: Profit and loss tracking with auto-calculated net profit and profit margin columns
- **Role-Based Permissions**: Comprehensive permission system with assigned_events and custom permissions support

## External Dependencies

### Core Dependencies
- **Database**: Supabase (PostgreSQL) for primary data storage
- **UI Framework**: Radix UI and shadcn/ui for consistent component library
- **Charts**: Recharts for analytics and data visualization
- **Forms**: React Hook Form with Zod validation
- **Date Handling**: date-fns for date manipulation and formatting

### Optional Integrations
- **WhatsApp Business API**: For professional messaging and automated business communications (requires WHATSAPP_API_KEY and WHATSAPP_PHONE_NUMBER_ID)
- **File Storage**: Built-in file management system

### Build Tools
- **TypeScript**: Full type safety across the stack
- **ESBuild**: Production bundling for server-side code
- **Vite**: Development server and client-side bundling
- **TailwindCSS**: Utility-first styling with custom wedding theme

## Deployment Strategy

### Development Environment
- **Replit Configuration**: Optimized for Replit development environment
- **Hot Reload**: Vite HMR for rapid development
- **Database**: Supabase connection via environment variables
- **Port Configuration**: Development server on port 5000

### Production Deployment
- **Build Process**: Separate client and server builds
- **Static Assets**: Client build served from dist/public
- **Server Bundle**: ESBuild bundled Node.js application
- **Environment Variables**: DATABASE_URL, WHATSAPP_API_KEY, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_BUSINESS_PHONE

### Scaling Considerations
- **Database**: PostgreSQL with connection pooling via Supabase
- **File Storage**: Currently local, can be extended to cloud storage
- **Caching**: TanStack Query provides client-side caching
- **API Rate Limiting**: Can be implemented for external service calls

## Telegram Rebuild Instructions

### Architecture
The system implements three specialized Telegram bots:

**CEO Bot (`TELEGRAM_BOT_TOKEN_CEO`)**
- Personal assistant for CEO with 1:1 chat capabilities
- Commands: `/start`, `/brief`, `/today`, `/addtask`, `/remindme`, `/done`, `/snooze`, `/leads`
- Natural language processing for "remind me" and "follow up" patterns
- Auto-deadline calculation (48h default)
- Integration with CRM, Calendar, and Sheets

**Team Bot (`TELEGRAM_BOT_TOKEN_TEAM`)**
- Group coordination for PSPL internal team
- Commands: `/standup`, `/assign`, `/due`, `/overdue`, `/status`
- Mention parsing `@name` for task assignments
- Daily standup templates and collection
- Team metrics and performance tracking

**Client Bot (`TELEGRAM_BOT_TOKEN_CLIENT`)**
- Customer-facing support and information
- Commands: `/rsvp`, `/timeline`, `/documents`, `/contact`, `/venue`, `/menu`
- Safe responses with luxury wedding branding
- RSVP collection with dietary preferences
- Smart query handling and planner forwarding

### Testing Checklist
1. **Webhook Setup**: Set URLs for all 3 bots at `/api/telegram/webhook/{ceo|team|client}`
2. **Self-Test**: Create task via `/addtask 'Test task' 'auto'` → confirm in Sheets
3. **Reminder Test**: Set 2-minute deadline, verify DM, test `/done` and `/snooze`
4. **Team Test**: `/assign @Riya Get decorator quote tomorrow` → DM to @Riya
5. **Client Test**: `/rsvp 3 veg 1 jain` → write to guests sheet, echo confirmation
6. **Health Check**: `/api/telegram/health` returns `ok:true` and bot states

### Environment Variables Required
```
TELEGRAM_BOT_TOKEN_CEO=
TELEGRAM_BOT_TOKEN_TEAM=
TELEGRAM_BOT_TOKEN_CLIENT=
TELEGRAM_CEO_CHAT_ID=
TELEGRAM_TEAM_GROUP_ID=
GOOGLE_SERVICE_ACCOUNT_JSON_BASE64=
GOOGLE_SHEETS_LEADS_ID=
GOOGLE_SHEETS_TASKS_ID=
GOOGLE_SHEETS_PR_ID=
GOOGLE_CALENDAR_ID=
APP_BASE_URL=
JWT_SECRET=
```

### Command Reference
**CEO Commands:**
- `/brief` → Daily overview with tasks, leads, calendar
- `/addtask <description> [deadline]` → Create task with smart deadline
- `/remindme <what> <when>` → Personal reminders
- `/done` → Mark tasks complete
- Natural text: "Remind me to call florist tomorrow" → Auto-task creation

**Team Commands:**
- `/standup` → Daily team check-in template
- `/assign @name <task> [deadline]` → Assign with auto-notification
- `/due` → Today's team tasks
- `/overdue` → Flagged overdue items

**Client Commands:**
- `/rsvp <count> <dietary>` → RSVP confirmation
- `/timeline` → Wedding schedule
- `/contact` → PSPL contact information

## Changelog

```
Changelog:
- June 25, 2025. Initial setup
- July 23, 2025. Added P&L entries table with UUID primary keys, auto-calculated profit margins, and lead relationship tracking
- July 23, 2025. Implemented comprehensive role-based access control system with 6 roles, 16 granular permissions, event-based access, and UI permission gates
- July 23, 2025. Enhanced leads pipeline with contact tracking, follow-up dates, and planner assignments
- July 23, 2025. Added client portal foundation with document uploads and progress tracking for future beta release
- July 23, 2025. Completed Phase 2 security and intelligence layer: screenshot surveillance, AI-powered content classification, admin command center, watermark system, and client heatmap tracking
- July 23, 2025. Implemented Phase 3 enhancements: client welcome flow with OTP authentication, comprehensive demo data seeding system, team SOP documentation, and client pitch report generation
- July 25, 2025. Switched from Telegram to WhatsApp Business API integration: professional messaging platform with enterprise-grade features, automated business notifications, daily digests, lead alerts, security notifications, and comprehensive weekly reports
- July 23, 2025. Integrated Sol AI Assistant: Strategic Oracle of Light as CEO's second brain with task management, team monitoring, ritual reminders, and automated business insights
- July 23, 2025. Completed Sol's 5 Advanced Automation Triggers: client onboarding watcher (24h), team login monitor (48h), launch asset tracker, bug heat map generator (daily 5 PM), and sacred ritual reminders (9 AM morning alignment)
- July 24, 2025. Restored comprehensive dashboard with all Phase 3 & 4 features: 6-tab interface with Overview, Security, Analytics, Client Portal, Sol AI, and Priority management. Fixed login navigation and integrated all advanced CRM features including surveillance system, heatmap tracking, and AI-powered analytics.
- July 24, 2025. Implemented Phase 4 advanced admin features: AdminSubTabs component with 4 specialized tabs (Client Intel, Auto Follow-Up, PR & Marketing, AI Strategy), AddButton component for consistent UI, AISuggestionEngine with contextual AI assistance for emails/WhatsApp/proposals, Enhanced Leads View with AI-powered follow-ups, PR & Marketing Tracker with social media campaign management, and MBA-level strategic frameworks integration. Fixed logout button positioning per user feedback.
- July 24, 2025. Completed Phase 5 advanced CRM features: Lead Management System with automated message templates and tracking, Consultation Customizer with intelligent button toggles and preference mapping, Destination Wedding Workflow with venue reveals and payment gates, Client Folder Generator with Google Drive integration and contract management, Calendar & Auto Follow-ups with sprint logic for automated client nurturing, Memory Layer & AI Suggestions with JSON-style preference memory system, Phase 5 Dashboard with 10 comprehensive modules including MBA-level strategic frameworks from Harvard and INSEAD.
- July 25, 2025. Migrated from Telegram Bot to WhatsApp Business API: Removed all Telegram dependencies, implemented professional WhatsApp Business API integration with advanced messaging capabilities, created WhatsApp integration component for Sol AI dashboard, updated all business notification endpoints to use WhatsApp instead of Telegram, maintained all existing functionality while upgrading to enterprise-grade messaging platform.
- July 25, 2025. Implemented Unified WhatsApp Bot AI System: Created three-context bot architecture (Personal Assistant for CEO 1:1 chat, Team Bot for PSPL internal group operations, Client Bot for customer-facing communications), advanced natural language processing for task management, reminder system with Google Calendar integration, comprehensive bot management interface in Admin Panel, command-based interactions with intelligent parsing, and automated business workflow integration.
- January 09, 2025. Telegram Integration Rebuild: Replaced WhatsApp with comprehensive Telegram bot system featuring CEO Bot (personal assistant with smart reminders), Team Bot (group coordination and task assignment), Client Bot (customer-facing RSVP and support), integrated Google Sheets/Calendar services, reminder system with red flag detection, Admin Command Center with live feed and bot controls, natural language processing, auto-deadline calculation (48h default), and production-ready webhook architecture.
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```