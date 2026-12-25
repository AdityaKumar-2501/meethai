export function getStorefrontApiBase(): string {
  return (process.env.STOREFRONT_API_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function getAdminApiSecret(): string {
  return process.env.ADMIN_API_SECRET || "mithai-dev-shared-secret-change-me";
}

export async function storefrontAdminFetch(
  subpath: string,
  init: RequestInit = {}
): Promise<Response> {
  const url = `${getStorefrontApiBase()}/api/internal/admin/${subpath.replace(/^\//, "")}`;
  const headers = new Headers(init.headers);
  headers.set("x-admin-secret", getAdminApiSecret());
  return fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  });
}
