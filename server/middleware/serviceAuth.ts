import type { Request, Response, NextFunction } from "express";
import crypto from "crypto";

/**
 * Machine-to-machine auth for the Hermes bridge (/api/bridge/*).
 * Entirely separate from human Supabase auth: expects
 * `Authorization: Bearer <HERMES_SERVICE_TOKEN>` and compares in
 * constant time. The token is never logged or echoed back.
 */
export function requireServiceAuth(req: Request, res: Response, next: NextFunction) {
  const configured = process.env.HERMES_SERVICE_TOKEN;
  if (!configured) {
    // Fail closed: without a configured token the bridge does not exist.
    return res.status(404).json({ error: "not_found" });
  }

  const header = req.headers.authorization;
  const provided = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";

  const providedBuf = Buffer.from(provided);
  const configuredBuf = Buffer.from(configured);
  const valid =
    providedBuf.length === configuredBuf.length &&
    crypto.timingSafeEqual(providedBuf, configuredBuf);

  if (!valid) {
    return res.status(401).json({ error: "unauthorized" });
  }

  next();
}
