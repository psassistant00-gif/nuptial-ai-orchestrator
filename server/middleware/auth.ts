import type { Request, Response, NextFunction } from 'express'
import { supabaseAdmin } from '../lib/supabaseServer'

// Extend Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        role?: string
        user_metadata?: any
      }
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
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
    const allowedEmails = process.env.ALLOWED_EMAILS?.split(',').map(email => email.trim()) || []
    
    if (!user.email || !allowedEmails.includes(user.email)) {
      return res.status(403).json({ 
        error: 'Email not authorized', 
        email: user.email,
        message: 'Your email is not in the allow-list. Please contact an administrator.'
      })
    }

    // Check if user is admin
    const adminEmails = process.env.ADMIN_EMAILS?.split(',').map(email => email.trim()) || []
    const isAdmin = user.email && adminEmails.includes(user.email)

    // Attach user info to request
    req.user = {
      id: user.id,
      email: user.email,
      role: isAdmin ? 'admin' : 'user',
      user_metadata: user.user_metadata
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

    if (req.user.role !== role) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        required: role,
        current: req.user.role
      })
    }

    next()
  }
}