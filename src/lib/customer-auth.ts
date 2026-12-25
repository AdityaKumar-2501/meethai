import crypto from "crypto";
import { cookies } from "next/headers";
import { getStoreRepository } from "./repositories";
import type { PublicUser, User } from "./schemas";

export const CUSTOMER_COOKIE_NAME = "store_customer_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const SCRYPT_KEY_LEN = 64;
const HEX_REGEX = /^[0-9a-f]+$/i;

export interface CustomerSession {
  userId: string;
  email: string;
}

export function getSessionSecret(): string {
  const secret =
    process.env.CUSTOMER_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  return "dev-only-insecure-customer-session-secret-change-me";
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export function hashPassword(password: string): string {
  const saltHex = crypto.randomBytes(16).toString("hex");
  const hashHex = crypto
    .scryptSync(password, saltHex, SCRYPT_KEY_LEN)
    .toString("hex");
  return `${saltHex}:${hashHex}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!password || !stored) return false;
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [saltHex, hashHex] = parts;
  if (!saltHex || !hashHex || hashHex.length !== SCRYPT_KEY_LEN * 2) {
    return false;
  }
  if (!HEX_REGEX.test(saltHex) || !HEX_REGEX.test(hashHex)) {
    return false;
  }
  try {
    const derived = crypto.scryptSync(password, saltHex, SCRYPT_KEY_LEN);
    const expected = Buffer.from(hashHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    createdAt: user.createdAt,
  };
}

export function createCustomerSessionToken(user: PublicUser): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(
    JSON.stringify({
      role: "customer",
      sub: user.id,
      email: user.email,
      exp,
    })
  ).toString("base64url");
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifyCustomerSessionToken(
  token: string | undefined
): CustomerSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;
  const expected = signPayload(payloadB64);
  if (!timingSafeEqualStr(sig, expected)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as {
      role?: unknown;
      sub?: unknown;
      email?: unknown;
      exp?: unknown;
    };
    if (parsed.role !== "customer") return null;
    if (typeof parsed.sub !== "string" || parsed.sub.length === 0) return null;
    if (typeof parsed.email !== "string" || parsed.email.length === 0) {
      return null;
    }
    if (typeof parsed.exp !== "number") return null;
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    return { userId: parsed.sub, email: parsed.email };
  } catch {
    return null;
  }
}

export async function getCustomerSession(): Promise<CustomerSession | null> {
  const store = await cookies();
  const token = store.get(CUSTOMER_COOKIE_NAME)?.value;
  return verifyCustomerSessionToken(token);
}

export async function getCurrentCustomer(): Promise<PublicUser | null> {
  const session = await getCustomerSession();
  if (!session) return null;
  const user = await getStoreRepository().findUserById(session.userId);
  return user ? toPublicUser(user) : null;
}

export async function setCustomerSessionCookie(
  user: PublicUser,
  isHttps = false
): Promise<void> {
  const store = await cookies();
  const token = createCustomerSessionToken(user);
  store.set(CUSTOMER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps || process.env.FORCE_SECURE_COOKIES === "true",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearCustomerSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(CUSTOMER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
