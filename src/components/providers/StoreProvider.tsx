"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Category, Coupon, Product, SiteConfig } from "@/lib/schemas";
import { calculateTotals, type CartTotals } from "@/lib/pricing";

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface CartEntry {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface HydratedCartItem {
  key: string;
  product: Product;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface StoreContextValue {
  site: SiteConfig;
  categories: Category[];
  products: Product[];
  cart: CartEntry[];
  cartItems: HydratedCartItem[];
  cartCount: number;
  wishlist: string[];
  coupon: Coupon | null;
  totals: CartTotals;
  hydrated: boolean;
  // Customer auth state
  user: CustomerUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<CustomerUser | null>;
  logoutCustomer: () => Promise<void>;
  setUser: (u: CustomerUser | null) => void;
  // Actions
  addToCart: (productId: string, variantId?: string, quantity?: number, showToast?: boolean) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => void;
  // Overlay state
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  zoomImage: { src: string; alt: string } | null;
  openZoom: (src: string, alt: string) => void;
  closeZoom: () => void;
  addedToastProduct: Product | null;
  closeAddedToast: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "store_cart_v1";
const WISHLIST_KEY = "store_wishlist_v1";
const COUPON_KEY = "store_coupon_v1";

export function StoreProvider({
  site,
  categories,
  products,
  children,
}: {
  site: SiteConfig;
  categories: Category[];
  products: Product[];
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);
  const [addedToastProduct, setAddedToastProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hydrate client state safely after mount
  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      if (rawCart) setCart(JSON.parse(rawCart) as CartEntry[]);
      const rawWish = localStorage.getItem(WISHLIST_KEY);
      if (rawWish) setWishlist(JSON.parse(rawWish) as string[]);
      const rawCoupon = localStorage.getItem(COUPON_KEY);
      if (rawCoupon) setCoupon(JSON.parse(rawCoupon) as Coupon);
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota error
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (coupon) localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
      else localStorage.removeItem(COUPON_KEY);
    } catch {
      // ignore
    }
  }, [coupon, hydrated]);

  const refreshUser = useCallback(async (): Promise<CustomerUser | null> => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = (await res.json()) as { user?: CustomerUser | null };
      const nextUser = data.user ?? null;
      setUser(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logoutCustomer = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local auth state even if network fails
    } finally {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  // Auto-dismiss "Added to your bag!" toast after 4.5s
  useEffect(() => {
    if (!addedToastProduct) return;
    const t = setTimeout(() => setAddedToastProduct(null), 4500);
    return () => clearTimeout(t);
  }, [addedToastProduct]);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const cartItems = useMemo<HydratedCartItem[]>(() => {
    const out: HydratedCartItem[] = [];
    for (const entry of cart) {
      const product = productMap.get(entry.productId);
      if (!product) continue;
      const variant =
        product.variants.find((v) => v.id === entry.variantId) ??
        product.variants[0];
      if (!variant) continue;
      out.push({
        key: `${product.id}:${variant.id}`,
        product,
        variantId: variant.id,
        variantLabel: variant.label,
        unitPrice: variant.price,
        quantity: entry.quantity,
        lineTotal: variant.price * entry.quantity,
      });
    }
    return out;
  }, [cart, productMap]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [cartItems]
  );

  const totals = useMemo(
    () =>
      calculateTotals({
        subtotal,
        shipping: site.shipping,
        coupon,
      }),
    [subtotal, site.shipping, coupon]
  );

  const addToCart = useCallback(
    (productId: string, variantId?: string, quantity = 1, showToast = true) => {
      const product = productMap.get(productId);
      if (!product) return;
      const resolvedVariantId = variantId ?? product.variants[0]?.id;
      if (!resolvedVariantId) return;

      setCart((prev) => {
        const idx = prev.findIndex(
          (e) => e.productId === productId && e.variantId === resolvedVariantId
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(99, next[idx].quantity + quantity),
          };
          return next;
        }
        return [...prev, { productId, variantId: resolvedVariantId, quantity }];
      });

      if (showToast) {
        setAddedToastProduct(product);
      }
    },
    [productMap]
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      setCart((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (e) => !(e.productId === productId && e.variantId === variantId)
          );
        }
        return prev.map((e) =>
          e.productId === productId && e.variantId === variantId
            ? { ...e, quantity: Math.min(99, quantity) }
            : e
        );
      });
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((e) => !(e.productId === productId && e.variantId === variantId))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCoupon(null);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const applyCoupon = useCallback(
    async (code: string): Promise<{ ok: boolean; error?: string }> => {
      const cleaned = code.trim().toUpperCase();
      if (!cleaned) return { ok: false, error: "Enter a coupon code." };
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: cleaned, subtotal }),
        });
        const data = (await res.json()) as { coupon?: Coupon; error?: string };
        if (!res.ok || !data.coupon) {
          return { ok: false, error: data.error ?? "Invalid coupon code." };
        }
        setCoupon(data.coupon);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error checking coupon." };
      }
    },
    [subtotal]
  );

  const removeCoupon = useCallback(() => setCoupon(null), []);

  const value: StoreContextValue = {
    site,
    categories,
    products,
    cart,
    cartItems,
    cartCount,
    wishlist,
    coupon,
    totals,
    hydrated,
    user,
    authLoading,
    refreshUser,
    logoutCustomer,
    setUser,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    quickViewProduct,
    openQuickView: setQuickViewProduct,
    closeQuickView: () => setQuickViewProduct(null),
    zoomImage,
    openZoom: (src, alt) => setZoomImage({ src, alt }),
    closeZoom: () => setZoomImage(null),
    addedToastProduct,
    closeAddedToast: () => setAddedToastProduct(null),
    searchOpen,
    setSearchOpen,
    wishlistOpen,
    setWishlistOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
