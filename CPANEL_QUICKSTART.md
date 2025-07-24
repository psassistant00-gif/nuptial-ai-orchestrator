# 🚀 Quick cPanel Deployment for PSPLWeddings.com

## 1. Upload Files
Upload these files to: `/home/u577663381/domains/psplweddings.com/public_html/app/`

```
✅ dist/public/ (entire folder - your website files)
✅ dist/index.js (your server)
✅ dist/package.json (dependencies)
✅ dist/.env.example (rename to .env and configure)
```

## 2. Database Setup in cPanel
1. Create PostgreSQL database in cPanel
2. Note your database credentials
3. Run the SQL commands from DEPLOYMENT_GUIDE.md

## 3. Configure Environment
Rename `.env.example` to `.env` and update:
```bash
DATABASE_URL=postgresql://your_db_user:your_db_pass@localhost:5432/your_db_name
NODE_ENV=production
PORT=3000
```

## 4. Install & Start
In your app directory via SSH or cPanel Terminal:
```bash
# Install dependencies
npm install

# Start the application
node index.js
```

## 5. Domain Configuration
Point `app.psplweddings.com` to your Node.js app (port 3000) via cPanel or contact hosting support.

## 📞 Quick Support
- Database issues: Check DATABASE_URL format
- Permission errors: `chmod 755` on folders, `chmod 644` on files
- Port conflicts: Change PORT in .env

Your luxury wedding CRM will be live at `app.psplweddings.com`! 🎉