import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { storefrontAdminFetch } from "@/lib/storefront-client";
import { AdminShell } from "@/components/admin/AdminShell";
import type {
  Category,
  Coupon,
  Order,
  Product,
  SiteConfig,
  ThemeConfig,
} from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/login");
  }

  let data: {
    site: SiteConfig;
    theme: ThemeConfig;
    categories: Category[];
    products: Product[];
    coupons: Coupon[];
    orders: Order[];
  };

  try {
    const res = await storefrontAdminFetch("bootstrap");
    if (!res.ok) {
      throw new Error(`Storefront API returned HTTP ${res.status}.`);
    }
    data = (await res.json()) as typeof data;
  } catch (err) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--color-background)]">
        <div className="max-w-md w-full rounded-[var(--radius-banner)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center space-y-3">
          <h1 className="font-display text-2xl font-bold text-[var(--color-primary)]">
            Storefront API unreachable
          </h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            {err instanceof Error
              ? err.message
              : "Check STOREFRONT_API_URL and ADMIN_API_SECRET in admin-app environment settings."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <AdminShell
      initialSite={data.site}
      initialTheme={data.theme}
      initialCategories={data.categories}
      initialProducts={data.products}
      initialCoupons={data.coupons}
      initialOrders={data.orders}
    />
  );
}
