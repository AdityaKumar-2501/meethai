import { z } from "zod";

export const toneSchema = z.enum(["peach", "blush", "sage", "butter", "primary"]);
export type Tone = z.infer<typeof toneSchema>;

export const navLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  external: z.boolean().optional(),
});

export const siteConfigSchema = z.object({
  brand: z.object({
    name: z.string().min(1),
    tagline: z.string(),
    logoIcon: z.enum(["flower", "sparkle", "diamond"]).default("flower"),
    email: z.string(),
    phone: z.string(),
    whatsappNumber: z.string().optional(),
    location: z.string(),
    copyright: z.string(),
    socialHandle: z.string(),
    socialUrl: z.string(),
    currency: z.object({
      code: z.string().min(1),
      symbol: z.string().min(1),
      locale: z.string().min(1),
    }),
  }),
  announcement: z.object({
    enabled: z.boolean(),
    text: z.string(),
    href: z.string(),
  }),
  navigation: z.array(navLinkSchema),
  shipping: z.object({
    freeShippingThreshold: z.number().min(0),
    flatRate: z.number().min(0),
    estimatedDays: z.string(),
  }),
  hero: z.object({
    badge: z.string(),
    titleLead: z.string(),
    titleItalic: z.string(),
    subtitle: z.string(),
    primaryCta: z.object({ label: z.string(), href: z.string() }),
    secondaryCta: z.object({ label: z.string(), href: z.string() }),
    image: z.string(),
    imageAlt: z.string(),
    imageLabel: z.string(),
  }),
  benefitsStrip: z.array(
    z.object({
      icon: z.enum(["flower", "sparkle", "diamond"]),
      text: z.string(),
    })
  ),
  homeSections: z.object({
    categories: z.object({
      eyebrow: z.string(),
      title: z.string(),
      caption: z.string(),
    }),
    bestsellers: z.object({
      eyebrow: z.string(),
      title: z.string(),
      ctaLabel: z.string(),
      ctaHref: z.string(),
    }),
    promoBanner: z.object({
      badge: z.string(),
      title: z.string(),
      subtitle: z.string(),
      ctaLabel: z.string(),
      ctaHref: z.string(),
      image: z.string(),
      imageAlt: z.string(),
    }),
    promises: z.object({
      eyebrow: z.string(),
      title: z.string(),
      items: z.array(
        z.object({
          icon: z.enum(["flower", "sparkle", "diamond"]),
          title: z.string(),
          description: z.string(),
          tone: toneSchema,
          image: z.string().optional(),
        })
      ),
    }),
    testimonials: z.object({
      eyebrow: z.string(),
      title: z.string(),
      items: z.array(
        z.object({
          id: z.string(),
          rating: z.number().min(1).max(5),
          quote: z.string(),
          author: z.string(),
          location: z.string(),
        })
      ),
    }),
    socialFeed: z.object({
      eyebrow: z.string(),
      title: z.string(),
      images: z.array(
        z.object({
          src: z.string(),
          alt: z.string(),
          href: z.string(),
        })
      ),
    }),
  }),
  shopPage: z.object({
    eyebrow: z.string(),
    title: z.string(),
    subtitle: z.string(),
    underPriceFilter: z.number().min(0),
  }),
  aboutPage: z.object({
    eyebrow: z.string(),
    title: z.string(),
    subtitle: z.string(),
    paragraphs: z.array(z.string()),
    stats: z.array(z.object({ value: z.string(), label: z.string() })),
  }),
  checkout: z.object({
    demoNotice: z.string(),
    paymentMethods: z.array(
      z.object({
        id: z.enum(["upi", "card", "cod"]),
        label: z.string(),
        description: z.string(),
        inputLabel: z.string().optional(),
        inputPlaceholder: z.string().optional(),
      })
    ),
  }),
  footer: z.object({
    columns: z.array(
      z.object({
        title: z.string(),
        links: z.array(navLinkSchema),
      })
    ),
  }),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Expected 6-digit hex color");

export const themeConfigSchema = z.object({
  colors: z.object({
    background: hexColor,
    surface: hexColor,
    surfaceMuted: hexColor,
    primary: hexColor,
    primaryHover: hexColor,
    primaryForeground: hexColor,
    text: hexColor,
    textMuted: hexColor,
    border: hexColor,
    blush: hexColor,
    peach: hexColor,
    butter: hexColor,
    sage: hexColor,
    danger: hexColor,
  }),
  typography: z.object({
    displayFont: z.string().min(1),
    bodyFont: z.string().min(1),
  }),
  radii: z.object({
    card: z.string().min(1),
    banner: z.string().min(1),
    pill: z.string().min(1),
  }),
});

export type ThemeConfig = z.infer<typeof themeConfigSchema>;

export const categorySchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  name: z.string().min(1),
  description: z.string().default(""),
  image: z.string().min(1),
  tone: toneSchema.default("peach"),
  showInShopTabs: z.boolean().default(true),
  order: z.number().int().default(0),
});

export type Category = z.infer<typeof categorySchema>;

export const variantSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  price: z.number().min(0),
  stock: z.number().int().min(0).default(0),
});

export type ProductVariant = z.infer<typeof variantSchema>;

export const productSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  name: z.string().min(1),
  shortDescription: z.string().default(""),
  description: z.string().default(""),
  category: z.string().min(1),
  tags: z.array(z.string()).default([]),
  badge: z.string().default(""),
  eyebrow: z.string().default(""),
  rating: z.number().min(0).max(5).default(4.8),
  reviewLabel: z.string().default("Customer favourite"),
  images: z.array(z.string().min(1)).min(1),
  variants: z.array(variantSchema).min(1),
  ingredients: z.string().default(""),
  shippingNote: z.string().default(""),
  bestseller: z.boolean().default(false),
  active: z.boolean().default(true),
});

export type Product = z.infer<typeof productSchema>;

export const couponSchema = z.object({
  code: z.string().min(2).transform((v) => v.trim().toUpperCase()),
  type: z.enum(["fixed", "percent"]),
  value: z.number().positive(),
  minSubtotal: z.number().min(0).default(0),
  description: z.string().default(""),
  active: z.boolean().default(true),
});

export type Coupon = z.infer<typeof couponSchema>;

export const orderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
]);

export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const orderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  variantLabel: z.string(),
  unitPrice: z.number().min(0),
  quantity: z.number().int().positive(),
  image: z.string(),
});

export const userSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .transform((v) => v.toLowerCase()),
  phone: z.string().trim().min(7),
  passwordHash: z.string().min(1),
  createdAt: z.string().min(1),
});

export type User = z.infer<typeof userSchema>;

export const publicUserSchema = userSchema.omit({ passwordHash: true });
export type PublicUser = z.infer<typeof publicUserSchema>;

export const signupRequestSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .transform((v) => v.toLowerCase()),
  phone: z.string().trim().min(7, "Enter a valid mobile number"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type SignupRequest = z.infer<typeof signupRequestSchema>;

export const loginRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1, "Enter your password"),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const updateProfileRequestSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .transform((v) => v.toLowerCase()),
  phone: z.string().trim().min(7, "Enter a valid mobile number"),
});

export type UpdateProfileRequest = z.infer<typeof updateProfileRequestSchema>;

export const orderSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string(),
  status: orderStatusSchema,
  userId: z.string().optional(),
  userEmail: z.string().optional(),
  customer: z.object({
    name: z.string().min(1),
    phone: z.string().min(6),
    address: z.string().min(3),
    city: z.string().min(2),
    pincode: z.string().min(4),
  }),
  paymentMethod: z.enum(["upi", "card", "cod"]),
  paymentDetail: z.string().optional(),
  items: z.array(orderItemSchema).min(1),
  subtotal: z.number().min(0),
  deliveryFee: z.number().min(0),
  discount: z.number().min(0),
  couponCode: z.string().optional(),
  total: z.number().min(0),
});

export type Order = z.infer<typeof orderSchema>;

export const checkoutRequestSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Enter your full name"),
    phone: z.string().trim().min(7, "Enter a valid mobile number"),
    address: z.string().trim().min(4, "Enter your delivery address"),
    city: z.string().trim().min(2, "Enter your city"),
    pincode: z.string().trim().min(4, "Enter a valid PIN code"),
  }),
  paymentMethod: z.enum(["upi", "card", "cod"]),
  paymentDetail: z.string().trim().optional(),
  couponCode: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().positive().max(99),
      })
    )
    .min(1, "Your bag is empty"),
});

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;
