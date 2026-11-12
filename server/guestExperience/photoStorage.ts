import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { isSupabaseServerConfigured, supabaseAdmin } from "../lib/supabaseServer";

export interface PhotoStorage {
  readonly kind: "local" | "supabase";
  put(key: string, data: Buffer, mime: string): Promise<void>;
  get(key: string): Promise<Buffer | null>;
}

const MAX_BYTES = 6 * 1024 * 1024; // 6 MB decoded
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export class PhotoValidationError extends Error {}

function sniffMime(buf: Buffer): string | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length > 12 && buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

/**
 * Accepts a data URL or bare base64. Trusts the file's own bytes, not the
 * declared type, and rejects anything that is not a real jpeg/png/webp.
 */
export function decodeUploadedImage(input: unknown): { data: Buffer; mime: string } {
  if (typeof input !== "string" || input.length === 0) throw new PhotoValidationError("No image provided");
  const base64 = input.replace(/^data:[^;]+;base64,/, "");
  if (base64.length > Math.ceil((MAX_BYTES * 4) / 3) + 8) throw new PhotoValidationError("Image is too large (max 6 MB)");
  const data = Buffer.from(base64, "base64");
  if (data.length === 0 || data.length > MAX_BYTES) throw new PhotoValidationError("Image is empty or too large (max 6 MB)");
  const mime = sniffMime(data);
  if (!mime || !ALLOWED.has(mime)) throw new PhotoValidationError("Only JPEG, PNG or WebP photos are allowed");
  return { data, mime };
}

export function newPhotoKey(weddingId: number, mime: string): string {
  const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
  return `${weddingId}/${crypto.randomUUID()}.${ext}`; // server-generated only: no user-controlled path parts
}

class LocalDiskStorage implements PhotoStorage {
  readonly kind = "local" as const;
  constructor(private root: string) {}
  private resolve(key: string) {
    const full = path.resolve(this.root, key);
    if (!full.startsWith(path.resolve(this.root) + path.sep)) throw new Error("Invalid storage key");
    return full;
  }
  async put(key: string, data: Buffer) {
    const full = this.resolve(key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, data);
  }
  async get(key: string) {
    try {
      return await fs.readFile(this.resolve(key));
    } catch {
      return null;
    }
  }
}

// NOTE: written against the Supabase Storage API but NOT exercised against a live
// bucket in this build. Verify with a real bucket before relying on it.
class SupabaseStorage implements PhotoStorage {
  readonly kind = "supabase" as const;
  constructor(private bucket: string) {}
  async put(key: string, data: Buffer, mime: string) {
    const { error } = await supabaseAdmin.storage.from(this.bucket).upload(key, data, { contentType: mime, upsert: false });
    if (error) throw new Error(`Photo upload failed: ${error.message}`);
  }
  async get(key: string) {
    const { data, error } = await supabaseAdmin.storage.from(this.bucket).download(key);
    if (error || !data) return null;
    return Buffer.from(await data.arrayBuffer());
  }
}

let storageInstance: PhotoStorage | null = null;

export function getPhotoStorage(): PhotoStorage {
  if (storageInstance) return storageInstance;
  const bucket = process.env.GE_PHOTO_BUCKET;
  storageInstance = bucket && isSupabaseServerConfigured
    ? new SupabaseStorage(bucket)
    : new LocalDiskStorage(process.env.GE_PHOTO_DIR || path.resolve(process.cwd(), "storage/guest-photos"));
  return storageInstance;
}

export function setPhotoStorageForTests(s: PhotoStorage | null) {
  storageInstance = s;
}
