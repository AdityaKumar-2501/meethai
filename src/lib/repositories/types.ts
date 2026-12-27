import type {
  Category,
  Coupon,
  Order,
  OrderStatus,
  Product,
  SiteConfig,
  ThemeConfig,
  User,
} from "../schemas";

/**
 * Storage contract for the entire e-commerce engine.
 * Swap the default JsonStoreRepository for PrismaStoreRepository,
 * SupabaseStoreRepository, or DrizzleStoreRepository without changing
 * any page, API route, or UI component.
 */
export interface StoreRepository {
  // Site copy, navigation & section config
  getSiteConfig(): Promise<SiteConfig>;
  updateSiteConfig(config: SiteConfig): Promise<SiteConfig>;

  // Design tokens / theme
  getTheme(): Promise<ThemeConfig>;
  updateTheme(theme: ThemeConfig): Promise<ThemeConfig>;

  // Categories
  listCategories(): Promise<Category[]>;
  saveCategory(category: Category): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  // Products
  listProducts(options?: { includeInactive?: boolean }): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getProductById(id: string): Promise<Product | null>;
  saveProduct(product: Product): Promise<Product>;
  deleteProduct(id: string): Promise<void>;

  // Coupons
  listCoupons(): Promise<Coupon[]>;
  getCouponByCode(code: string): Promise<Coupon | null>;
  saveCoupon(coupon: Coupon): Promise<Coupon>;
  deleteCoupon(code: string): Promise<void>;

  // Users
  findUserByEmail(email: string): Promise<User | null>;
  findUserById(id: string): Promise<User | null>;
  createUser(user: User): Promise<User>;
  updateUser(params: {
    id: string;
    name: string;
    email: string;
    phone: string;
  }): Promise<User>;

  // Orders
  listOrders(): Promise<Order[]>;
  listOrdersByUser(userId: string): Promise<Order[]>;
  getOrderById(id: string): Promise<Order | null>;
  createOrder(order: Order): Promise<Order>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order>;
  deleteOrder(id: string): Promise<void>;

  // Inventory
  decrementVariantStock(
    items: Array<{ productId: string; variantId: string; quantity: number }>
  ): Promise<void>;
}

/**
 * Payment/checkout contract.
 * DemoCheckoutAdapter records the order directly. Later, add
 * RazorpayCheckoutAdapter or StripeCheckoutAdapter implementing this same interface.
 */
export interface CheckoutAdapter {
  readonly mode: "demo" | "live";
  createPaymentIntent(params: {
    orderId: string;
    amount: number;
    currency: string;
    method: "upi" | "card" | "cod";
  }): Promise<{
    referenceId: string;
    status: "demo_confirmed" | "requires_action";
    clientSecret?: string;
  }>;
}
