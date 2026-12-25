import crypto from "crypto";

export const ADMIN_SECRET_HEADER = "x-admin-secret";

function timingSafeEqualStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export function getAdminApiSecret(): string {
  return process.env.ADMIN_API_SECRET || "mithai-dev-shared-secret-change-me";
}

/**
 * Verifies server-to-server requests coming from the standalone `admin-app/`.
 * Never exposes an admin login surface on the public storefront.
 */
export function verifyAdminApiSecret(req: Request): boolean {
  const provided = req.headers.get(ADMIN_SECRET_HEADER);
  if (!provided) return false;
  return timingSafeEqualStr(provided, getAdminApiSecret());
}
