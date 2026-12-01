import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** In-memory sliding-window rate limiter (demo). Production: Redis/edge rate limiting. */
const hits = new Map<string, number[]>();
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) {
    hits.set(key, arr);
    return false;
  }
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 10_000) hits.clear();
  return true;
}

export function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

/** Same-origin check for state-changing requests (CSRF defence in depth). */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients / same-origin navigations without Origin
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

// ---------- Demo dashboard session ----------
// DEMO ONLY: a single shared access code. Production replaces this with real
// user accounts, hashed passwords / SSO, roles and audit logging.
export const SESSION_COOKIE = "inv_dash";
const secret = () => process.env.DASHBOARD_SESSION_SECRET || "demo-only-secret-change-in-production";
export const accessCode = () => process.env.DASHBOARD_ACCESS_CODE || "innoversa-demo";

export function signSession(expiresAt: number) {
  const payload = `owner.${expiresAt}`;
  return `${payload}.${createHmac("sha256", secret()).update(payload).digest("hex")}`;
}

export function verifySession(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [role, exp, sig] = parts;
  const expected = createHmac("sha256", secret()).update(`${role}.${exp}`).digest("hex");
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  return Number(exp) > Date.now();
}

export function checkAccessCode(code: string): boolean {
  const a = Buffer.from(code);
  const b = Buffer.from(accessCode());
  return a.length === b.length && timingSafeEqual(a, b);
}
