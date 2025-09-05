# Google OAuth → Supabase → App Login Loop Audit Report

## Summary (Root Cause)

**Root Cause:** The ProtectedRoute component is immediately redirecting users to login when `supabase.auth.getSession()` returns null, which happens during the OAuth callback flow before tokens are processed. This creates a race condition where the callback page never gets a chance to process the tokens and establish the session.

The critical issue is in `ProtectedRoute.tsx` lines 56-60: the component redirects to `/login` if no user is found, but during OAuth callbacks, there's a brief moment where no session exists yet. The auth guard kicks in before the callback page can process the tokens.

## PASS/FAIL Table

| Check ID | Description | Status | Issue |
|----------|-------------|---------|--------|
| env-01 | Frontend Supabase config | ✅ PASS | Environment variables exist and are properly configured |
| client-01 | Supabase client auth options | ✅ PASS | Client has robust auth options with PKCE flow |
| login-01 | Login redirectTo configuration | ✅ PASS | OAuth properly configured with redirectTo callback URL |
| route-01 | Auth callback route exists | ✅ PASS | `/auth/callback` route properly configured in App.tsx |
| callback-01 | AuthCallback handles both flows | ✅ PASS | Robust callback handles PKCE and hash flows with retries |
| guard-01 | Auth guard race condition | ❌ FAIL | ProtectedRoute immediately redirects before session can be established |

## Required File Edits

### 1. Fix ProtectedRoute Race Condition
**File:** `client/src/components/auth/ProtectedRoute.tsx`

**Problem:** Lines 56-60 immediately redirect if no user found
```typescript
if (!user || !user.email) {
  console.log("No user or email found, redirecting to login");
  setLocation('/login', { replace: true });
  return;
}
```

**Fix:** Add delay for session establishment during OAuth flow
```typescript
if (!user || !user.email) {
  // During OAuth flow, allow time for callback to process tokens
  const isCallbackFlow = window.location.pathname === '/auth/callback' || 
                         window.location.hash.includes('access_token') ||
                         new URLSearchParams(window.location.search).has('code');
  
  if (isCallbackFlow) {
    console.log("OAuth callback in progress, waiting for session...");
    // Give callback page time to process tokens
    setTimeout(() => checkAuth(), 2000);
    return;
  }
  
  console.log("No user or email found, redirecting to login");
  setLocation('/login', { replace: true });
  return;
}
```

### 2. Alternative: Exclude Callback Route from Protection
**File:** `client/src/App.tsx`

**Current:**
```typescript
<Route path="/auth/callback" component={AuthCallback} />
```

**Alternative Fix:** Move callback route outside ProtectedRoute wrapper to avoid guard interference:
```typescript
<Switch>
  <Route path="/login" component={Login} />
  <Route path="/auth/callback" component={AuthCallback} />
  {/* All other routes remain protected */}
  <Route path="/">
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  </Route>
</Switch>
```

## External Console Actions

### Google Cloud Console
1. **Navigate to:** [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials
2. **Click on:** "Supabase Google Auth" OAuth 2.0 client
3. **Verify Authorized redirect URIs include:**
   - `https://banmzimcadqjdjubdnkq.supabase.co/auth/v1/callback`
4. **Verify Authorized JavaScript origins include:**
   - `https://app.psplweddings.com`
   - `https://destination-wedding-crm-pankhurisharma1.replit.app`

### Supabase Dashboard  
1. **Navigate to:** [Supabase Dashboard](https://supabase.com/dashboard) → Authentication → URL Configuration
2. **Verify Site URL:** `https://app.psplweddings.com`
3. **Verify Redirect URLs include:**
   - `https://app.psplweddings.com/auth/callback`
   - `https://destination-wedding-crm-pankhurisharma1.replit.app/auth/callback`

## Retest Steps

1. **Apply the ProtectedRoute fix** (recommended approach)
2. **Clear browser cache and localStorage**
3. **Navigate to:** `https://app.psplweddings.com/login`
4. **Click "Continue with Google"**
5. **Complete OAuth flow**
6. **Check DevTools → Application → Local Storage:**
   - Should see `sb-banmzimcadqjdjubdnkq-auth-token` with valid session
7. **Should land on dashboard without redirect loop**

## If Still Failing

### Callback Console Logs to Check
Open DevTools Console during OAuth and look for:
```
Starting auth callback...
Found #access_token → extracting tokens and setting session
Session set via hash tokens.
No session yet (try 1) → waiting 400ms
✅ Session ready → redirecting to dashboard
```

### Local Storage Verification
In DevTools → Application → Storage → Local Storage → `app.psplweddings.com`:
- Should contain: `sb-banmzimcadqjdjubdnkq-auth-token`
- Value should have `access_token` and `refresh_token` fields

### Common Remaining Issues
1. **Still no callback page:** Google OAuth redirect URIs not configured correctly
2. **Callback shows but fails:** Supabase project mismatch or token processing error
3. **Session created but cleared:** Auth state listeners clearing session immediately

The primary fix is eliminating the ProtectedRoute race condition that prevents the OAuth callback from completing successfully.