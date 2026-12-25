"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Tag,
  FileText,
  Palette,
  LogOut,
  ExternalLink,
} from "lucide-react";
import type {
  Category,
  Coupon,
  Order,
  OrderStatus,
  Product,
  SiteConfig,
  ThemeConfig,
} from "@/lib/schemas";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { formatMoney, STOREFRONT_PUBLIC_URL } from "@/lib/utils";
import { ProductsTab } from "./ProductsTab";
import { CategoriesTab, CouponsTab, OrdersTab } from "./CategoriesOrdersTab";
import { ContentTab, ThemeTab } from "./ContentThemeTab";

type TabId =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "coupons"
  | "content"
  | "theme";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "categories", label: "Categories", icon: FolderTree },
  { id: "coupons", label: "Coupons", icon: Tag },
  { id: "content", label: "Content", icon: FileText },
  { id: "theme", label: "Theme", icon: Palette },
];

export function AdminShell({
  initialSite,
  initialTheme,
  initialCategories,
  initialProducts,
  initialCoupons,
  initialOrders,
}: {
  initialSite: SiteConfig;
  initialTheme: ThemeConfig;
  initialCategories: Category[];
  initialProducts: Product[];
  initialCoupons: Coupon[];
  initialOrders: Order[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [site, setSite] = useState(initialSite);
  const [theme, setTheme] = useState(initialTheme);
  const [categories, setCategories] = useState(initialCategories);
  const [products, setProducts] = useState(initialProducts);
  const [coupons, setCoupons] = useState(initialCoupons);
  const [orders, setOrders] = useState(initialOrders);
  const [toast, setToast] = useState<{ msg: string; tone: "ok" | "err" } | null>(null);

  const notify = (msg: string, tone: "ok" | "err" = "ok") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 3500);
  };

  const apiCall = async (url: string, init: RequestInit) => {
    const res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Request failed");
    return data;
  };

  const saveProduct = async (product: Product) => {
    const exists = products.some((p) => p.id === product.id);
    const data = await apiCall(
      exists ? `/api/proxy/products/${product.id}` : "/api/proxy/products",
      { method: exists ? "PUT" : "POST", body: JSON.stringify(product) }
    );
    const saved = data.product as Product;
    setProducts((prev) =>
      exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev]
    );
    router.refresh();
  };

  const deleteProduct = async (id: string) => {
    await apiCall(`/api/proxy/products/${id}`, { method: "DELETE" });
    setProducts((prev) => prev.filter((p) => p.id !== id));
    router.refresh();
  };

  const saveCategory = async (category: Category) => {
    const data = await apiCall("/api/proxy/categories", {
      method: "POST",
      body: JSON.stringify(category),
    });
    const saved = data.category as Category;
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [...prev, saved];
    });
    router.refresh();
  };

  const deleteCategory = async (id: string) => {
    await apiCall(`/api/proxy/categories/${id}`, { method: "DELETE" });
    setCategories((prev) => prev.filter((c) => c.id !== id));
    router.refresh();
  };

  const saveCoupon = async (coupon: Coupon) => {
    const data = await apiCall("/api/proxy/coupons", {
      method: "POST",
      body: JSON.stringify(coupon),
    });
    const saved = data.coupon as Coupon;
    setCoupons((prev) => {
      const rest = prev.filter((c) => c.code !== saved.code);
      return [...rest, saved];
    });
  };

  const deleteCoupon = async (code: string) => {
    await apiCall(`/api/proxy/coupons/${encodeURIComponent(code)}`, {
      method: "DELETE",
    });
    setCoupons((prev) => prev.filter((c) => c.code !== code));
  };

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    const data = await apiCall(`/api/proxy/orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    const updated = data.order as Order;
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  };

  const deleteOrder = async (id: string) => {
    await apiCall(`/api/proxy/orders/${id}`, { method: "DELETE" });
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const saveSite = async (next: SiteConfig) => {
    const data = await apiCall("/api/proxy/site", {
      method: "PUT",
      body: JSON.stringify(next),
    });
    setSite(data.site as SiteConfig);
    router.refresh();
  };

  const saveTheme = async (next: ThemeConfig) => {
    const data = await apiCall("/api/proxy/theme", {
      method: "PUT",
      body: JSON.stringify(next),
    });
    setTheme(data.theme as ThemeConfig);
    router.refresh();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const lowStockCount = products.filter(
    (p) => p.variants.reduce((sum, v) => sum + v.stock, 0) < 15
  ).length;

  return (
    <div className="min-h-screen bg-[var(--color-background)] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 lg:min-h-screen bg-[var(--color-primary)] text-[var(--color-primary-foreground)] p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between lg:justify-start gap-2.5 mb-6">
            <div className="inline-flex items-center gap-2">
              <BrandIcon name={site.brand.logoIcon} className="w-5 h-5" />
              <span className="font-display text-xl font-bold">{site.brand.name}</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest bg-white/15 px-2 py-0.5 rounded-full">
              Admin
            </span>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-[var(--color-butter)] text-[var(--color-primary)]"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-6 mt-6 border-t border-white/15">
          <a
            href={STOREFRONT_PUBLIC_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-white/80 hover:text-white py-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View live storefront
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-xs font-semibold text-white/80 hover:text-[var(--color-butter)] py-1.5 cursor-pointer text-left"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
        {toast && (
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-50 rounded-full px-5 py-2.5 text-sm font-bold shadow-xl ${
              toast.tone === "ok"
                ? "bg-[var(--color-sage)] text-[var(--color-primary)]"
                : "bg-[var(--color-blush)] text-[var(--color-danger)]"
            }`}
          >
            {toast.msg}
          </div>
        )}

        {tab === "overview" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                  ADMIN STUDIO
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--color-primary)]">
                  Welcome back
                </h1>
              </div>
              <div className="flex items-center gap-2 lg:hidden">
                <a
                  href={STOREFRONT_PUBLIC_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline !text-xs"
                >
                  Storefront
                </a>
                <button type="button" onClick={handleLogout} className="btn-outline !text-xs">
                  Sign out
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-[var(--radius-card)] bg-[var(--color-sage)] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]/70">
                  Demo Revenue
                </p>
                <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums">
                  {formatMoney(revenue, site.brand.currency)}
                </p>
              </div>
              <div className="rounded-[var(--radius-card)] bg-[var(--color-butter)] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]/70">
                  Orders
                </p>
                <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums">
                  {orders.length}
                </p>
              </div>
              <div className="rounded-[var(--radius-card)] bg-[var(--color-peach)] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]/70">
                  Live Products
                </p>
                <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums">
                  {products.filter((p) => p.active).length}
                </p>
              </div>
              <div className="rounded-[var(--radius-card)] bg-[var(--color-blush)] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]/70">
                  Low Stock
                </p>
                <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums">
                  {lowStockCount}
                </p>
              </div>
            </div>

            <div className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                Quick actions
              </h2>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => setTab("products")} className="btn-primary">
                  Manage products
                </button>
                <button type="button" onClick={() => setTab("content")} className="btn-outline">
                  Edit brand copy
                </button>
                <button type="button" onClick={() => setTab("theme")} className="btn-outline">
                  Change theme colors
                </button>
                <button type="button" onClick={() => setTab("orders")} className="btn-outline">
                  Review orders ({orders.length})
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "products" && (
          <ProductsTab
            site={site}
            products={products}
            categories={categories}
            onSave={saveProduct}
            onDelete={deleteProduct}
            notify={notify}
          />
        )}

        {tab === "orders" && (
          <OrdersTab
            site={site}
            orders={orders}
            onStatusChange={updateOrderStatus}
            onDelete={deleteOrder}
            notify={notify}
          />
        )}

        {tab === "categories" && (
          <CategoriesTab
            categories={categories}
            onSave={saveCategory}
            onDelete={deleteCategory}
            notify={notify}
          />
        )}

        {tab === "coupons" && (
          <CouponsTab
            coupons={coupons}
            onSave={saveCoupon}
            onDelete={deleteCoupon}
            notify={notify}
          />
        )}

        {tab === "content" && (
          <ContentTab site={site} onSave={saveSite} notify={notify} />
        )}

        {tab === "theme" && (
          <ThemeTab theme={theme} onSave={saveTheme} notify={notify} />
        )}
      </div>
    </div>
  );
}
