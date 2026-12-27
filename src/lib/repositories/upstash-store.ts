import { promises as fs } from "fs";
import path from "path";
import {
  categorySchema,
  couponSchema,
  orderSchema,
  productSchema,
  siteConfigSchema,
  themeConfigSchema,
  userSchema,
  type Category,
  type Coupon,
  type Order,
  type OrderStatus,
  type Product,
  type SiteConfig,
  type ThemeConfig,
  type User,
} from "../schemas";
import type { StoreRepository } from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content");
const KEY_PREFIX = process.env.UPSTASH_KEY_PREFIX || "mithai";

function redisKey(name: string): string {
  return `${KEY_PREFIX}:${name}`;
}

async function readSeedJson<T>(filename: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(path.join(CONTENT_DIR, filename), "utf8");
    return JSON.parse(raw) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw err;
  }
}

/**
 * Zero-dependency Upstash Redis REST repository for Vercel serverless hosting.
 * Automatically seeds missing keys from `content/*.json` on first read so the
 * storefront boots ready-to-shop with zero manual migration step.
 */
export class UpstashRedisStoreRepository implements StoreRepository {
  private readonly baseUrl: string;
  private readonly token: string;

  constructor(baseUrl: string, token: string) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.token = token;
  }

  private async command<T>(args: Array<string | number>): Promise<T> {
    const res = await fetch(this.baseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
      cache: "no-store",
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Upstash Redis error (${res.status}): ${body || res.statusText}`);
    }

    const payload = (await res.json()) as { result: T; error?: string };
    if (payload.error) {
      throw new Error(`Upstash Redis error: ${payload.error}`);
    }
    return payload.result;
  }

  private async getOrSeed<T>(name: string, seedFile: string, fallback: T): Promise<T> {
    const raw = await this.command<string | null>(["GET", redisKey(name)]);
    if (raw !== null && raw !== undefined) {
      return JSON.parse(raw) as T;
    }
    const seeded = await readSeedJson<T>(seedFile, fallback);
    await this.command(["SET", redisKey(name), JSON.stringify(seeded)]);
    return seeded;
  }

  private async setJson(name: string, value: unknown): Promise<void> {
    await this.command(["SET", redisKey(name), JSON.stringify(value)]);
  }

  // Site config
  async getSiteConfig(): Promise<SiteConfig> {
    const raw = await this.getOrSeed<unknown>("site", "site.json", {});
    return siteConfigSchema.parse(raw);
  }

  async updateSiteConfig(config: SiteConfig): Promise<SiteConfig> {
    const validated = siteConfigSchema.parse(config);
    await this.setJson("site", validated);
    return validated;
  }

  // Theme
  async getTheme(): Promise<ThemeConfig> {
    const raw = await this.getOrSeed<unknown>("theme", "theme.json", {});
    return themeConfigSchema.parse(raw);
  }

  async updateTheme(theme: ThemeConfig): Promise<ThemeConfig> {
    const validated = themeConfigSchema.parse(theme);
    await this.setJson("theme", validated);
    return validated;
  }

  // Categories
  async listCategories(): Promise<Category[]> {
    const raw = await this.getOrSeed<unknown[]>("categories", "categories.json", []);
    return raw.map((item) => categorySchema.parse(item)).sort((a, b) => a.order - b.order);
  }

  async saveCategory(category: Category): Promise<Category> {
    const validated = categorySchema.parse(category);
    const all = await this.listCategories();
    const idx = all.findIndex((c) => c.id === validated.id);
    if (idx >= 0) all[idx] = validated;
    else all.push(validated);
    all.sort((a, b) => a.order - b.order);
    await this.setJson("categories", all);
    return validated;
  }

  async deleteCategory(id: string): Promise<void> {
    const all = await this.listCategories();
    await this.setJson("categories", all.filter((c) => c.id !== id));
  }

  // Products
  async listProducts(options?: { includeInactive?: boolean }): Promise<Product[]> {
    const raw = await this.getOrSeed<unknown[]>("products", "products.json", []);
    const parsed = raw.map((item) => productSchema.parse(item));
    return options?.includeInactive ? parsed : parsed.filter((p) => p.active);
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const all = await this.listProducts({ includeInactive: true });
    return all.find((p) => p.slug === slug) ?? null;
  }

  async getProductById(id: string): Promise<Product | null> {
    const all = await this.listProducts({ includeInactive: true });
    return all.find((p) => p.id === id) ?? null;
  }

  async saveProduct(product: Product): Promise<Product> {
    const validated = productSchema.parse(product);
    const all = await this.listProducts({ includeInactive: true });
    const idx = all.findIndex((p) => p.id === validated.id);
    if (idx >= 0) all[idx] = validated;
    else all.unshift(validated);
    await this.setJson("products", all);
    return validated;
  }

  async deleteProduct(id: string): Promise<void> {
    const all = await this.listProducts({ includeInactive: true });
    await this.setJson("products", all.filter((p) => p.id !== id));
  }

  async decrementVariantStock(
    items: Array<{ productId: string; variantId: string; quantity: number }>
  ): Promise<void> {
    const required = new Map<string, { productId: string; variantId: string; quantity: number }>();
    for (const item of items) {
      if (item.quantity <= 0) continue;
      const key = `${item.productId}::${item.variantId}`;
      const existing = required.get(key);
      if (existing) existing.quantity += item.quantity;
      else required.set(key, { ...item });
    }
    if (required.size === 0) return;

    const all = await this.listProducts({ includeInactive: true });
    const byId = new Map(all.map((p) => [p.id, p]));
    const adjustments: Array<{ variant: Product["variants"][number]; quantity: number }> = [];

    for (const req of required.values()) {
      const product = byId.get(req.productId);
      if (!product || !product.active) {
        throw new Error(`Product "${req.productId}" is unavailable.`);
      }
      const variant = product.variants.find((v) => v.id === req.variantId);
      if (!variant) {
        throw new Error(`Variant "${req.variantId}" not found for ${product.name}.`);
      }
      if (variant.stock < req.quantity) {
        throw new Error(
          variant.stock <= 0
            ? `${product.name} (${variant.label}) is out of stock.`
            : `Only ${variant.stock} left in stock for ${product.name} (${variant.label}).`
        );
      }
      adjustments.push({ variant, quantity: req.quantity });
    }

    for (const adj of adjustments) {
      adj.variant.stock -= adj.quantity;
    }

    await this.setJson("products", all.map((p) => productSchema.parse(p)));
  }

  // Coupons
  async listCoupons(): Promise<Coupon[]> {
    const raw = await this.getOrSeed<unknown[]>("coupons", "coupons.json", []);
    return raw.map((item) => couponSchema.parse(item));
  }

  async getCouponByCode(code: string): Promise<Coupon | null> {
    const normalized = code.trim().toUpperCase();
    const all = await this.listCoupons();
    return all.find((c) => c.code === normalized) ?? null;
  }

  async saveCoupon(coupon: Coupon): Promise<Coupon> {
    const validated = couponSchema.parse(coupon);
    const all = await this.listCoupons();
    const idx = all.findIndex((c) => c.code === validated.code);
    if (idx >= 0) all[idx] = validated;
    else all.push(validated);
    await this.setJson("coupons", all);
    return validated;
  }

  async deleteCoupon(code: string): Promise<void> {
    const normalized = code.trim().toUpperCase();
    const all = await this.listCoupons();
    await this.setJson("coupons", all.filter((c) => c.code !== normalized));
  }

  // Users
  private async listUsers(): Promise<User[]> {
    const raw = await this.getOrSeed<unknown[]>("users", "users.json", []);
    return raw.map((item) => userSchema.parse(item));
  }

  async findUserByEmail(email: string): Promise<User | null> {
    const normalized = email.trim().toLowerCase();
    const all = await this.listUsers();
    return all.find((u) => u.email.toLowerCase() === normalized) ?? null;
  }

  async findUserById(id: string): Promise<User | null> {
    const all = await this.listUsers();
    return all.find((u) => u.id === id) ?? null;
  }

  async createUser(user: User): Promise<User> {
    const validated = userSchema.parse({
      ...user,
      email: user.email.trim().toLowerCase(),
    });
    const all = await this.listUsers();
    if (all.some((u) => u.email.toLowerCase() === validated.email)) {
      throw new Error("An account with this email already exists.");
    }
    all.push(validated);
    await this.setJson("users", all);
    return validated;
  }

  async updateUser(params: {
    id: string;
    name: string;
    email: string;
    phone: string;
  }): Promise<User> {
    const normalizedEmail = params.email.trim().toLowerCase();
    const all = await this.listUsers();
    const idx = all.findIndex((u) => u.id === params.id);
    if (idx < 0) {
      throw new Error("Account not found.");
    }
    const conflict = all.some(
      (u) => u.id !== params.id && u.email.toLowerCase() === normalizedEmail
    );
    if (conflict) {
      throw new Error("An account with this email already exists.");
    }
    const updated = userSchema.parse({
      ...all[idx],
      name: params.name.trim(),
      email: normalizedEmail,
      phone: params.phone.trim(),
    });
    all[idx] = updated;
    await this.setJson("users", all);
    return updated;
  }

  // Orders
  async listOrders(): Promise<Order[]> {
    const raw = await this.getOrSeed<unknown[]>("orders", "orders.json", []);
    return raw
      .map((item) => orderSchema.parse(item))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async listOrdersByUser(userId: string): Promise<Order[]> {
    const all = await this.listOrders();
    return all.filter((o) => o.userId === userId);
  }

  async getOrderById(id: string): Promise<Order | null> {
    const all = await this.listOrders();
    return all.find((o) => o.id === id) ?? null;
  }

  async createOrder(order: Order): Promise<Order> {
    const validated = orderSchema.parse(order);
    const all = await this.listOrders();
    all.unshift(validated);
    await this.setJson("orders", all);
    return validated;
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
    const all = await this.listOrders();
    const idx = all.findIndex((o) => o.id === id);
    if (idx < 0) throw new Error(`Order "${id}" not found.`);
    const updated = orderSchema.parse({ ...all[idx], status });
    all[idx] = updated;
    await this.setJson("orders", all);
    return updated;
  }

  async deleteOrder(id: string): Promise<void> {
    const all = await this.listOrders();
    await this.setJson("orders", all.filter((o) => o.id !== id));
  }
}
