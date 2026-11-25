import type { Request, Response, NextFunction } from 'express'
import bcrypt from 'bcryptjs'
import { isSupabaseServerConfigured, supabaseAdmin } from '../lib/supabaseServer'
import { storage } from '../storage'
import { authenticateClient, isCoupleApiPath } from '../couple/clientAuth'

// Couple sessions are fenced to /api/couple/*: several existing routes only check
// "logged in", so a client must never be allowed past this gate anywhere else.
function admitClient(req: Request, res: Response, next: NextFunction, client: NonNullable<Request['user']>) {
  if (!isCoupleApiPath(req.originalUrl)) {
    return res.status(403).json({ error: 'Couple accounts can only use the couple portal' })
  }
  req.user = client
  return next()
}

const rolePermissionMap: Record<string, string[]> = {
  admin: ['*'],
  partner: ['weddings:read', 'weddings:write', 'users:write', 'leads:read', 'leads:write', 'pnl:read', 'pnl:write', 'budgets:read', 'budgets:write', 'guests:read', 'guests:write', 'vendors:read', 'vendors:write', 'tasks:read', 'tasks:write', 'files:read', 'files:write', 'activity:read', 'agent_actions:read', 'agent_actions:approve', 'agent_actions:execute'],
  wedding_planner_executive: ['weddings:read', 'weddings:write', 'users:write', 'leads:read', 'leads:write', 'pnl:read', 'pnl:write', 'budgets:read', 'budgets:write', 'guests:read', 'guests:write', 'vendors:read', 'vendors:write', 'tasks:read', 'tasks:write', 'files:read', 'files:write', 'activity:read', 'agent_actions:read'],
}

const validRoles = new Set([
  'admin',
  'partner',
  'wedding_planner_executive',
  'client',
  'vendor',
])

const internalRoles = new Set(['admin', 'partner', 'wedding_planner_executive'])

function normalizeRole(role: unknown) {
  if (typeof role !== 'string') return 'client'
  if (role === 'super_admin') return 'admin'
  if (role === 'planner' || role === 'hospitality') return 'wedding_planner_executive'
  if (role === 'finance') return 'wedding_planner_executive'
  if (role === 'read_only' || role === 'viewer') return 'client'
  return validRoles.has(role) ? role : 'client'
}

function getSupabaseUserRole(user: any, isAdmin: boolean) {
  if (isAdmin) return 'admin'
  return normalizeRole(user.app_metadata?.role || user.user_metadata?.role)
}

async function ensureUserProfile(user: any, role: string) {
  const email = String(user.email || '').trim().toLowerCase()
  const existing = await storage.getUserByEmail(email)
  if (existing) return existing

  const name = user.user_metadata?.name || user.user_metadata?.full_name || email.split('@')[0]
  const password = await bcrypt.hash(`supabase-profile-only:${user.id}:${Date.now()}`, 10)

  return storage.createUser({
    username: email,
    email,
    name,
    role,
    password,
  })
}

// Extend Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        role?: string
        supabaseUserId?: string
        user_metadata?: any
      }
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    if (process.env.NODE_ENV !== 'production' && process.env.LOCAL_PREVIEW_AUTH === 'true') {
      req.user = {
        id: 'local-preview',
        email: process.env.LOCAL_PREVIEW_EMAIL || 'preview@pspl.local',
        role: 'admin',
        user_metadata: { preview: true }
      }
      return next()
    }

    if (!isSupabaseServerConfigured) {
      if (process.env.NODE_ENV !== 'production') {
        req.user = {
          id: 'local-preview',
          email: process.env.LOCAL_PREVIEW_EMAIL || 'preview@pspl.local',
          role: 'admin',
          user_metadata: { preview: true }
        }
        return next()
      }

      return res.status(503).json({
        error: 'Supabase server configuration missing',
        message: 'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before using protected API routes.'
      })
    }

    const authHeader = req.headers.authorization
    const token = authHeader?.replace('Bearer ', '')
    
    if (!token) {
      return res.status(401).json({ error: 'No authentication token provided' })
    }

    // Verify token with Supabase
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
    
    if (error || !user) {
      return res.status(401).json({ error: 'Invalid or expired token' })
    }

    // Check email allow-list
    const missingAuthEnv = ['ALLOWED_EMAILS', 'ADMIN_EMAILS'].filter((name) => !process.env[name])
    if (missingAuthEnv.length > 0) {
      console.error(`[auth] Missing required auth env: ${missingAuthEnv.join(', ')}`)
      return res.status(503).json({
        error: 'Production auth allow-list configuration missing',
        missingEnv: missingAuthEnv,
        message: `Set ${missingAuthEnv.join(', ')} before using protected API routes.`
      })
    }

    const allowedEmailEnv = process.env.ALLOWED_EMAILS
    const adminEmailEnv = process.env.ADMIN_EMAILS
    if (!allowedEmailEnv || !adminEmailEnv) {
      return res.status(503).json({
        error: 'Production auth allow-list configuration missing',
        missingEnv: [
          ...(!allowedEmailEnv ? ['ALLOWED_EMAILS'] : []),
          ...(!adminEmailEnv ? ['ADMIN_EMAILS'] : []),
        ],
        message: 'Set ALLOWED_EMAILS and ADMIN_EMAILS before using protected API routes.'
      })
    }

    const allowedEmails = allowedEmailEnv.split(',').map(email => email.trim().toLowerCase()).filter(Boolean)
    
    if (!user.email || !allowedEmails.includes(user.email.toLowerCase())) {
      // Not staff: allow only an existing, planner-created couple profile (feature-flagged).
      const client = await authenticateClient(user)
      if (client) return admitClient(req, res, next, client)
      return res.status(403).json({
        error: 'Email not authorized', 
        email: user.email,
        message: 'Your email is not in the allow-list. Please contact an administrator.'
      })
    }

    // Check if user is admin
    const adminEmails = adminEmailEnv.split(',').map(email => email.trim().toLowerCase()).filter(Boolean)
    const isAdmin = user.email && adminEmails.includes(user.email.toLowerCase())
    const metadataRole = getSupabaseUserRole(user, Boolean(isAdmin))
    const profile = await ensureUserProfile(user, metadataRole)
    const role = isAdmin ? 'admin' : normalizeRole(profile.role || metadataRole)

    if (!internalRoles.has(role)) {
      if (role === 'client') {
        const client = await authenticateClient(user)
        if (client) return admitClient(req, res, next, client)
      }
      return res.status(403).json({
        error: 'External login disabled for MVP v1',
        currentRole: role,
        message: 'Client and vendor login are frozen for the internal PSPL test run.'
      })
    }

    // Attach user info to request
    req.user = {
      id: String(profile.id),
      email: user.email,
      role,
      supabaseUserId: user.id,
      user_metadata: {
        ...user.user_metadata,
        name: profile.name,
        assignedWeddingIds: user.app_metadata?.assignedWeddingIds || user.user_metadata?.assignedWeddingIds,
        psplUserId: profile.id,
      }
    }

    next()
  } catch (error) {
    console.error('Auth middleware error:', error)
    return res.status(500).json({ error: 'Authentication service error' })
  }
}

export function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    if (req.user.role !== role && req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        required: role,
        current: req.user.role
      })
    }

    next()
  }
}

export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    const role = req.user.role || 'wedding_planner_executive'
    const permissions = rolePermissionMap[role] || []
    if (!permissions.includes('*') && !permissions.includes(permission)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        required: permission,
        currentRole: role
      })
    }

    next()
  }
}

export function requireWeddingAccess(paramName = 'weddingId') {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    const role = req.user.role || 'wedding_planner_executive'
    if (role === 'admin' || role === 'partner' || role === 'wedding_planner_executive') return next()

    const weddingId = String(req.params[paramName] || req.body.weddingId || req.query.weddingId || '')
    const assigned = Array.isArray(req.user.user_metadata?.assignedWeddingIds)
      ? req.user.user_metadata.assignedWeddingIds.map(String)
      : []

    if (!weddingId || assigned.includes(weddingId)) return next()

    return res.status(403).json({
      error: 'Wedding access denied',
      weddingId
    })
  }
}
