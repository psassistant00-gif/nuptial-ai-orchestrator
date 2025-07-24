# Nuptial AI Orchestrator - cPanel Deployment Guide

## Overview
Deploy your luxury wedding planner CRM to `app.psplweddings.com` on your shared hosting environment.

## Pre-Deployment Requirements

### 1. Database Setup
You need a PostgreSQL database on your hosting provider:
- Create a PostgreSQL database through cPanel
- Note down: DATABASE_URL, host, port, username, password, database name
- Import the schema (provided below)

### 2. Node.js Environment
Verify your hosting supports:
- Node.js 18+ 
- npm package manager
- Environment variable configuration

## Deployment Steps

### Step 1: Upload Files
Upload the following to `/home/u577663381/domains/psplweddings.com/public_html/app/`:

```
dist/
├── public/          # Frontend build (serve as static files)
├── index.js         # Server bundle
├── package.json     # Production dependencies
└── node_modules/    # Dependencies (if needed)
```

### Step 2: Environment Configuration
Create `.env` file in your app directory:

```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@host:port/database

# Production Settings
NODE_ENV=production
PORT=3000

# Optional: Telegram Integration
TELEGRAM_BOT_TOKEN=your_telegram_bot_token

# Optional: Email Notifications  
EMAIL_HOST=your_smtp_host
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

### Step 3: Database Schema Setup
Run this SQL in your PostgreSQL database:

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'viewer',
    assigned_events TEXT[],
    permissions JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leads table
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    wedding_date DATE,
    venue VARCHAR(255),
    guest_count INTEGER,
    budget_estimate INTEGER,
    current_stage VARCHAR(100) DEFAULT 'New',
    assigned_planner VARCHAR(255),
    contact_date DATE,
    follow_up_date DATE,
    probability INTEGER DEFAULT 50,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- P&L Entries table
CREATE TABLE pnl_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID REFERENCES leads(id),
    event_name VARCHAR(255) NOT NULL,
    revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
    expenses DECIMAL(10,2) NOT NULL DEFAULT 0,
    net_profit DECIMAL(10,2) GENERATED ALWAYS AS (revenue - expenses) STORED,
    profit_margin DECIMAL(5,4) GENERATED ALWAYS AS (
        CASE WHEN revenue > 0 THEN (revenue - expenses) / revenue ELSE 0 END
    ) STORED,
    event_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert demo admin user (password: admin123)
INSERT INTO users (username, password, name, email, role) VALUES 
('admin', '$2b$10$8rI8FkX9QJz4K8K4K8K4K8K4K8K4K8K4K8K4K8K4K8K4K8K4K8K4K8', 'Admin User', 'admin@psplweddings.com', 'admin');
```

### Step 4: Start Application
In your app directory, run:

```bash
# Install dependencies (if not uploaded)
npm install --production

# Start the application
node dist/index.js
```

### Step 5: Process Manager (Recommended)
Use PM2 for production process management:

```bash
# Install PM2 globally
npm install -g pm2

# Start application with PM2
pm2 start dist/index.js --name "nuptial-ai"

# Save PM2 configuration
pm2 save
pm2 startup
```

## Domain Configuration

### Apache/Nginx Proxy Setup
Configure your web server to proxy requests to the Node.js app:

**Apache (.htaccess):**
```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ http://localhost:3000/$1 [P,L]
```

**Nginx:**
```nginx
location / {
    proxy_pass http://localhost:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
}
```

## File Structure on Server

```
/home/u577663381/domains/psplweddings.com/public_html/app/
├── dist/
│   ├── public/
│   │   ├── index.html
│   │   ├── assets/
│   │   └── ...
│   └── index.js
├── .env
├── package.json
└── node_modules/ (optional)
```

## Security Considerations

1. **File Permissions:**
   ```bash
   chmod 644 .env
   chmod 755 dist/
   chmod 644 dist/index.js
   ```

2. **Database Security:**
   - Use strong database passwords
   - Limit database user permissions
   - Enable SSL if available

3. **Application Security:**
   - Keep dependencies updated
   - Monitor logs for suspicious activity
   - Use HTTPS (SSL certificate)

## Troubleshooting

### Common Issues:

1. **Port conflicts:** Change PORT in .env file
2. **Database connection:** Verify DATABASE_URL format
3. **File permissions:** Check file/folder permissions
4. **Node.js version:** Ensure Node.js 18+ is available

### Logs:
Check application logs:
```bash
pm2 logs nuptial-ai
```

## Backup Strategy

1. **Database:** Regular PostgreSQL dumps
2. **Application files:** Keep deployment package
3. **Environment files:** Secure backup of .env

## Support

For deployment issues specific to your hosting provider, consult their Node.js deployment documentation or contact their support team.

---

**Ready to deploy?** Follow these steps in order and your Nuptial AI Orchestrator will be live at `app.psplweddings.com`!