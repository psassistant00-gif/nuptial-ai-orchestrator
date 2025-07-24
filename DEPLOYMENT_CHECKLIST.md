# 📋 Deployment Checklist for app.psplweddings.com

## ✅ Pre-Deployment (Complete)
- [x] Application built successfully
- [x] Production files generated in `dist/`
- [x] Database schema prepared (`SQL_SCHEMA.sql`)
- [x] Environment configuration template (`.env.example`)
- [x] Deployment guides created

## 🚀 Your Next Steps

### 1. Database Setup
- [ ] Create PostgreSQL database in cPanel
- [ ] Execute `SQL_SCHEMA.sql` in your database
- [ ] Note database credentials (host, port, username, password, database name)

### 2. File Upload
Upload to `/home/u577663381/domains/psplweddings.com/public_html/app/`:
- [ ] `dist/public/` (entire folder - frontend files)
- [ ] `dist/index.js` (server application)
- [ ] `dist/package.json` (production dependencies)
- [ ] `dist/.env.example` → rename to `.env`

### 3. Configuration
- [ ] Edit `.env` file with your database credentials
- [ ] Set correct `DATABASE_URL`
- [ ] Configure optional Telegram bot token (if desired)

### 4. Installation & Launch
```bash
# Install dependencies
npm install

# Start application
node index.js
```

### 5. Domain Configuration
- [ ] Point `app.psplweddings.com` to your Node.js application
- [ ] Test login with: admin / admin123
- [ ] Verify all 6 dashboard tabs load correctly

## 📁 Files Ready for Upload

```
dist/
├── public/           # Static frontend files (HTML, CSS, JS)
├── index.js          # Node.js server (109KB)
├── package.json      # Production dependencies
└── .env.example      # Environment template
```

## 🎯 Success Indicators

✅ Database connection successful  
✅ Login page loads at app.psplweddings.com  
✅ Admin dashboard shows 6 tabs  
✅ Leads pipeline displays sample data  
✅ All features functional (Overview, Security, Analytics, Client Portal, Sol AI, Priority)

## 🆘 Troubleshooting

**Database Issues:**
- Verify DATABASE_URL format: `postgresql://user:pass@host:port/db`
- Check PostgreSQL service is running
- Ensure database user has proper permissions

**Application Issues:**
- Check Node.js version (18+ required)
- Verify file permissions (755 for folders, 644 for files)
- Review application logs for errors

**Domain Issues:**
- Confirm subdomain points to correct directory
- Check if hosting supports Node.js applications
- Contact hosting support for Node.js proxy configuration

---

Your sophisticated luxury wedding CRM is ready to go live! 🌟