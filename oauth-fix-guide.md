# 🚨 CRITICAL OAUTH FIX NEEDED

## **IMMEDIATE ACTION REQUIRED**

The screenshot shows OAuth is working but Supabase is redirecting to wrong URLs:
- Current: `https://app.psplweddings.com/a...token_type=bearer`
- Needed: `https://app.psplweddings.com/auth/callback#access_token=...`

## **SUPABASE DASHBOARD FIX (URGENT)**

1. **Go to**: [Supabase Dashboard](https://supabase.com/dashboard) → Your Project
2. **Navigate to**: Authentication → URL Configuration  
3. **Set EXACTLY**:
   - **Site URL**: `https://app.psplweddings.com`
   - **Additional Redirect URLs**: 
     - `https://app.psplweddings.com/auth/callback`
     - `https://destination-wedding-crm-pankhurisharma1.replit.app/auth/callback`

4. **CRITICAL**: Remove any other redirect URLs that might be interfering

5. **Click Save**

## **TEST AFTER FIX**
- Clear browser cache/cookies
- Try OAuth again
- Should redirect to `/auth/callback` instead of `/a...` paths

The tokens are being generated correctly - we just need to fix the redirect URL configuration!