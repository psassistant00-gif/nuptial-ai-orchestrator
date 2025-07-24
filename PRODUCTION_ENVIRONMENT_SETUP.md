# 🔧 Production Environment Setup

## Quick Deploy Commands

### Option 1: Replit Deployment (Recommended)
```bash
# Your app is already configured for Replit deployment
# Simply click the "Deploy" button in the Replit interface
# Domain will be: https://nuptial-ai-orchestrator.replit.app
```

### Option 2: Manual Cloud Deployment
```bash
# Build for production
npm run build

# Deploy backend
npm start

# Serve frontend from dist/public
```

## Environment Variables Template
```env
# Copy this to your production environment
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://[user]:[password]@[host]:[port]/[database]

# Optional API Keys (add when available)
GOOGLE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
TELEGRAM_BOT_TOKEN=your_bot_token
WHATSAPP_API_KEY=your_whatsapp_key
INSTAGRAM_API_KEY=your_instagram_key
FACEBOOK_ACCESS_TOKEN=your_facebook_token

# Security
SESSION_SECRET=generate_random_32_char_string
JWT_SECRET=generate_random_jwt_secret
```

## Database Migration Script
```sql
-- Run this after deployment to optimize for production
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_weddings_date ON weddings(wedding_date);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_pnl_date ON pnl_entries(date);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Update statistics
ANALYZE;
```

## Health Check Script
```bash
#!/bin/bash
# Save as health_check.sh and run periodically

APP_URL="https://your-domain.com"

# Check application health
response=$(curl -s -o /dev/null -w "%{http_code}" $APP_URL/health)

if [ $response == "200" ]; then
    echo "✅ Application is healthy"
else
    echo "❌ Application health check failed: $response"
    # Add notification logic here
fi

# Check database connection
response=$(curl -s -o /dev/null -w "%{http_code}" $APP_URL/api/leads)

if [ $response == "200" ]; then
    echo "✅ Database connection is healthy"
else
    echo "❌ Database connection failed: $response"
fi
```

## Performance Monitoring Setup
```javascript
// Add to server/index.ts for production monitoring
import { performance } from 'perf_hooks';

// Request timing middleware
app.use((req, res, next) => {
  const start = performance.now();
  
  res.on('finish', () => {
    const duration = performance.now() - start;
    console.log(`${req.method} ${req.path} - ${duration.toFixed(2)}ms`);
    
    // Alert on slow requests
    if (duration > 5000) {
      console.warn(`Slow request detected: ${req.method} ${req.path} - ${duration.toFixed(2)}ms`);
    }
  });
  
  next();
});
```

## Backup Automation Script
```bash
#!/bin/bash
# Save as backup.sh and run daily via cron

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"
DB_URL="your_database_url"

# Create backup directory
mkdir -p $BACKUP_DIR

# Database backup
pg_dump $DB_URL > $BACKUP_DIR/database_backup_$DATE.sql

# Compress backup
gzip $BACKUP_DIR/database_backup_$DATE.sql

# Remove backups older than 30 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete

echo "Backup completed: database_backup_$DATE.sql.gz"

# Optional: Upload to cloud storage
# aws s3 cp $BACKUP_DIR/database_backup_$DATE.sql.gz s3://your-backup-bucket/
```

## SSL Certificate Setup (if not using Replit)
```nginx
# Nginx configuration for custom deployment
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/private.key;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```