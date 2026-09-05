import { NextRequest } from "next/server";
import crypto from "crypto";

const ADMIN_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function credentials() {
  return {
    username: process.env.ADMIN_USERNAME || "Vijos",
    password: process.env.ADMIN_PASSWORD || "Vijos@123",
  };
}

function secret() {
  return process.env.ADMIN_AUTH_SECRET || `${credentials().username}:${credentials().password}:vijos-admin`;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expected = credentials();
  return safeEqual(username, expected.username) && safeEqual(password, expected.password);
}

/** Signed token: "<expiryMs>.<hmac(expiryMs)>". */
export function createAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + ADMIN_TOKEN_TTL_MS;
  const signature = crypto.createHmac("sha256", secret()).update(String(expiresAt)).digest("hex");
  return { token: `${expiresAt}.${signature}`, expiresAt };
}

export function isValidAdminToken(token: string | null): boolean {
  if (!token) return false;
  const [expiresAtRaw, signature] = token.split(".");
  const expiresAt = Number(expiresAtRaw);
  if (!expiresAtRaw || !signature || !Number.isFinite(expiresAt)) return false;
  if (expiresAt < Date.now()) return false;
  const expected = crypto.createHmac("sha256", secret()).update(expiresAtRaw).digest("hex");
  return safeEqual(signature, expected);
}

/** Checks the Bearer/x-admin-token header on mutating API requests. */
export function isAuthorizedAdmin(req: NextRequest): boolean {
  const bearer = req.headers.get("authorization");
  const token = bearer?.startsWith("Bearer ") ? bearer.slice(7) : req.headers.get("x-admin-token");
  return isValidAdminToken(token);
}
