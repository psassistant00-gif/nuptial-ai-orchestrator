import type { Request } from "express";
import { storage } from "../storage";

/**
 * Couple portal login rules (opt-in via ENABLE_COUPLE_PORTAL=true).
 *
 * A couple may sign in only when ALL of these hold:
 *  - the Supabase session is valid AND the email is verified;
 *  - a PSPL client profile with that email already exists (a planner creates it
 *    through POST /api/weddings/:id/client, so random sign-ups are rejected);
 *  - that profile is linked to at least one wedding (wedding.clientId).
 *
 * Wedding scope is read from the database, never from user-editable Supabase
 * metadata (users can edit their own user_metadata).
 */
export function couplePortalEnabled(): boolean {
  return process.env.ENABLE_COUPLE_PORTAL === "true";
}

type SessionUser = NonNullable<Request["user"]>;

export async function authenticateClient(supabaseUser: {
  id: string;
  email?: string | null;
  email_confirmed_at?: string | null;
}): Promise<SessionUser | null> {
  if (!couplePortalEnabled()) return null;
  const email = String(supabaseUser.email || "").trim().toLowerCase();
  if (!email || !supabaseUser.email_confirmed_at) return null;

  const profile = await storage.getUserByEmail(email);
  if (!profile || profile.role !== "client") return null;

  const weddings = await storage.getWeddingsByClient(profile.id);
  if (weddings.length === 0) return null;

  return {
    id: String(profile.id),
    email,
    role: "client",
    supabaseUserId: supabaseUser.id,
    user_metadata: {
      name: profile.name,
      assignedWeddingIds: weddings.map((w) => String(w.id)),
      psplUserId: profile.id,
    },
  };
}

/** A client session may reach the couple API and nothing else. */
export function isCoupleApiPath(originalUrl: string): boolean {
  const path = originalUrl.split("?")[0];
  return path === "/api/couple" || path.startsWith("/api/couple/");
}
