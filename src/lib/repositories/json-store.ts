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

// Simple per-file write mutex to avoid concurrent JSON clobbering inside one Node process.
const writeLocks = new Map<string, Promise<void>>();

async function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const previous = writeLocks.get(key) ?? Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  writeLocks.set(key, previous.then(() => next));
  await previous;
  try {
    return await fn();
  } finally {
    release();
  }
}

async function readJson<T>(filename: string): Promise<T> {
  const fullPath = path.join(CONTENT_DIR, filename);
  const raw = await fs.readFile(fullPath, "utf8");
  return JSON.parse(raw) as T;
}

async function readUsersSafe(): Promise<User[]> {
  try {
    const raw = await readJson<unknown[]>("users.json");
    return raw.map((item) => userSchema.parse(item));
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code?: unknown }).code === "ENOENT"
    ) {
      return [];
    }
    throw err;
  }
}

async function writeJsonAtomic(filename: string, data: unknown): Promise<void> {
  const fullPath = path.join(CONTENT_DIR, filename);
  const tmpPath = `${fullPath}.${process.pid}.${Date.now()}.tmp`;
  await fs.mkdir(CONTENT_DIR, { recursive: true });
  await fs.writeFile(tmpPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await fs.rename(tmpPath, fullPath);
}

export class JsonStoreRepository implements StoreRepository {
  async getSiteConfig(): Promise<SiteConfig> {
    const raw = await readJson<unknown>("site.json");
    return siteConfigSchema.parse(raw);
  }

  async updateSiteConfig(config: SiteConfig): Promise<SiteConfig> {
    const validated = siteConfigSchema.parse(config);
    await withLock("site.json", () => writeJsonAtomic("site.json", validated));
    return validated;
  }

  async getTheme(): Promise<ThemeConfig> {
    const raw = await readJson<unknown>("theme.json");
    return themeConfigSchema.parse(raw);
  }

  async updateTheme(theme: ThemeConfig): Promise<ThemeConfig> {
    const validated = themeConfigSchema.parse(theme);
    await withLock("theme.json", () => writeJsonAtomic("theme.json", validated));
    return validated;
  }

  async listCategories(): Promise<Category[]> {
    const raw = await readJson<unknown[]>("categories.json");
    return raw
      .map((item) => categorySchema.parse(item))
      .sort((a, b) => a.order - b.order);
  }

  async saveCategory(category: Category): Promise<Category> {
    const validated = categorySchema.parse(category);
    return withLock("categories.json", async () => {
      const all = await this.listCategories();
      const idx = all.findIndex((c) => c.id === validated.id);
      if (idx >= 0) {
        all[idx] = validated;
      } else {
        all.push(validated);
      }
      all.sort((a, b) => a.order - b.order);
      await writeJsonAtomic("categories.json", all);
      return validated;
    });
  }

  async deleteCategory(id: string): Promise<void> {
    return withLock("categories.json", async () => {
      const all = await this.listCategories();
      const next = all.filter((c) => c.id !== id);
      await writeJsonAtomic("categories.json", next);
    });
  }

  async listProducts(options?: { includeInactive?: boolean }): Promise<Product[]> {
    const raw = await readJson<unknown[]>("products.json");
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
    return withLock("products.json", async () => {
      const all = await this.listProducts({ includeInactive: true });
      const idx = all.findIndex((p) => p.id === validated.id);
      if (idx >= 0) {
        all[idx] = validated;
      } else {
        all.unshift(validated);
      }
      await writeJsonAtomic("products.json", all);
      return validated;
    });
  }

  async deleteProduct(id: string): Promise<void> {
    return withLock("products.json", async () => {
      const all = await this.listProducts({ includeInactive: true });
      const next = all.filter((p) => p.id !== id);
      await writeJsonAtomic("products.json", next);
    });
  }

  async listCoupons(): Promise<Coupon[]> {
    const raw = await readJson<unknown[]>("coupons.json");
    return raw.map((item) => couponSchema.parse(item));
  }

  async getCouponByCode(code: string): Promise<Coupon | null> {
    const normalized = code.trim().toUpperCase();
    const all = await this.listCoupons();
    return all.find((c) => c.code === normalized) ?? null;
  }

  async saveCoupon(coupon: Coupon): Promise<Coupon> {
    const validated = couponSchema.parse(coupon);
    return withLock("coupons.json", async () => {
      const all = await this.listCoupons();
      const idx = all.findIndex((c) => c.code === validated.code);
      if (idx >= 0) {
        all[idx] = validated;
      } else {
        all.push(validated);
      }
      await writeJsonAtomic("coupons.json", all);
      return validated;
    });
  }

  async deleteCoupon(code: string): Promise<void> {
    const normalized = code.trim().toUpperCase();
    return withLock("coupons.json", async () => {
      const all = await this.listCoupons();
      await writeJsonAtomic(
        "coupons.json",
        all.filter((c) => c.code !== normalized)
      );
    });
  }

  async findUserByEmail(email: string): Promise<User | null> {
    const normalized = email.trim().toLowerCase();
    const all = await readUsersSafe();
    return all.find((u) => u.email.toLowerCase() === normalized) ?? null;
  }

  async findUserById(id: string): Promise<User | null> {
    const all = await readUsersSafe();
    return all.find((u) => u.id === id) ?? null;
  }

  async createUser(user: User): Promise<User> {
    const validated = userSchema.parse({
      ...user,
      email: user.email.trim().toLowerCase(),
    });
    return withLock("users.json", async () => {
      const all = await readUsersSafe();
      const exists = all.some(
        (u) => u.email.toLowerCase() === validated.email.toLowerCase()
      );
      if (exists) {
        throw new Error("An account with this email already exists.");
      }
      all.push(validated);
      await writeJsonAtomic("users.json", all);
      return validated;
    });
  }

  async updateUser(params: {
    id: string;
    name: string;
    email: string;
    phone: string;
  }): Promise<User> {
    const normalizedEmail = params.email.trim().toLowerCase();
    return withLock("users.json", async () => {
      const all = await readUsersSafe();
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
      await writeJsonAtomic("users.json", all);
      return updated;
    });
  }

  async listOrders(): Promise<Order[]> {
    const raw = await readJson<unknown[]>("orders.json");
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
    return withLock("orders.json", async () => {
      const all = await this.listOrders();
      all.unshift(validated);
      await writeJsonAtomic("orders.json", all);
      return validated;
    });
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
    return withLock("orders.json", async () => {
      const all = await this.listOrders();
      const idx = all.findIndex((o) => o.id === id);
      if (idx < 0) {
        throw new Error(`Order "${id}" not found.`);
      }
      const updated = orderSchema.parse({ ...all[idx], status });
      all[idx] = updated;
      await writeJsonAtomic("orders.json", all);
      return updated;
    });
  }

  async deleteOrder(id: string): Promise<void> {
    return withLock("orders.json", async () => {
      const all = await this.listOrders();
      await writeJsonAtomic(
        "orders.json",
        all.filter((o) => o.id !== id)
      );
    });
  }

  async decrementVariantStock(
    items: Array<{ productId: string; variantId: string; quantity: number }>
  ): Promise<void> {
    return withLock("products.json", async () => {
      const all = await this.listProducts({ includeInactive: true });
      const byProductId = new Map(all.map((p) => [p.id, p]));

      // Aggregate requested quantities per (productId, variantId) so duplicate
      // line items are checked together before mutating any variant.
      const totals = new Map<string, Map<string, number>>();
      for (const item of items) {
        if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
          throw new Error("Requested quantity must be a positive integer.");
        }
        let variantMap = totals.get(item.productId);
        if (!variantMap) {
          variantMap = new Map<string, number>();
          totals.set(item.productId, variantMap);
        }
        variantMap.set(
          item.variantId,
          (variantMap.get(item.variantId) ?? 0) + item.quantity
        );
      }

      // First pass: validate every requested item against current stock.
      for (const [productId, variantMap] of totals.entries()) {
        const product = byProductId.get(productId);
        if (!product || !product.active) {
          throw new Error(`Product "${productId}" is unavailable.`);
        }
        for (const [variantId, requestedQty] of variantMap.entries()) {
          const variant = product.variants.find((v) => v.id === variantId);
          if (!variant) {
            throw new Error(
              `Variant "${variantId}" not found for ${product.name}.`
            );
          }
          if (variant.stock < requestedQty) {
            if (variant.stock <= 0) {
              throw new Error(
                `${product.name} (${variant.label}) is currently out of stock.`
              );
            }
            throw new Error(
              `Only ${variant.stock} left in stock for ${product.name} (${variant.label}).`
            );
          }
        }
      }

      // Second pass: apply all decrements atomically.
      for (const [productId, variantMap] of totals.entries()) {
        const product = byProductId.get(productId)!;
        for (const variant of product.variants) {
          const requestedQty = variantMap.get(variant.id);
          if (requestedQty !== undefined) {
            variant.stock -= requestedQty;
          }
        }
      }

      await writeJsonAtomic("products.json", all);
    });
  }
}
