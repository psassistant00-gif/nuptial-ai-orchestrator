import crypto from "node:crypto";

/** 32 random bytes → 43 base64url characters. */
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function generateGuestToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

/** Only this hash is stored; the raw token exists in the guest's link and nowhere else. */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/** Cheap shape check so junk never reaches the database. */
export function isPlausibleToken(token: unknown): token is string {
  return typeof token === "string" && TOKEN_PATTERN.test(token);
}

// ── Signed, expiring file URLs (photos) ────────────────────────────────────────

let devSecret: string | null = null;

function signingSecret(): string {
  const configured = process.env.GE_SIGNING_SECRET;
  if (configured && configured.length >= 16) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("GE_SIGNING_SECRET (16+ chars) is required in production for photo URLs.");
  }
  devSecret ??= crypto.randomBytes(32).toString("hex"); // dev: links die on restart
  return devSecret;
}

function mac(photoId: string, exp: number, download: boolean): string {
  return crypto
    .createHmac("sha256", signingSecret())
    .update(`${photoId}.${exp}.${download ? 1 : 0}`)
    .digest("base64url");
}

export function signPhotoUrl(photoId: string, opts: { ttlSeconds?: number; download?: boolean } = {}): string {
  const exp = Math.floor(Date.now() / 1000) + (opts.ttlSeconds ?? 15 * 60);
  const download = Boolean(opts.download);
  return `/api/ge/files/${photoId}?exp=${exp}&dl=${download ? 1 : 0}&sig=${mac(photoId, exp, download)}`;
}

export function verifyPhotoSignature(photoId: string, exp: unknown, dl: unknown, sig: unknown): boolean {
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || typeof sig !== "string") return false;
  if (expNum < Math.floor(Date.now() / 1000)) return false;
  const expected = mac(photoId, expNum, dl === "1");
  const a = Buffer.from(expected);
  const b = Buffer.from(sig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
