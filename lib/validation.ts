import { z } from "zod";

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name.").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{9,16}$/, "Please enter a valid phone number."),
  city: z.string().trim().min(2, "Please enter your city.").max(60),
  address: z.string().trim().min(8, "Please enter your full delivery address.").max(300),
  notes: z.string().trim().max(300).optional().or(z.literal("")),
  idempotencyKey: z.string().min(8).max(80),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1, "Your cart is empty.")
    .max(30),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(120),
  slug: z
    .string()
    .trim()
    .regex(/^([a-z0-9]+(?:-[a-z0-9]+)*)?$/, "Slug must be lowercase words joined by dashes.")
    .max(100)
    .optional()
    .or(z.literal("")),
  description: z.string().trim().min(4).max(400),
  details: z.string().trim().max(1500).optional().or(z.literal("")),
  category: z.string().trim().min(2).max(60),
  price: z.coerce.number().int().min(1).max(1000000),
  deliveryCharge: z.preprocess((v) => (v === "" || v === null || v === undefined ? 0 : v), z.coerce.number().int().min(0).max(100000)).default(250),
  compareAtPrice: z
    .union([z.coerce.number().int().min(1).max(1000000), z.literal("")])
    .optional(),
  imageUrl: z
    .string()
    .trim()
    .min(1)
    .max(600)
    .refine(
      (v) => v.startsWith("/") || /^https?:\/\//i.test(v),
      "Image must be a site path (/products/...) or a full http(s) URL.",
    ),
  images: z.array(z.string().trim().min(1).max(600)).max(10).optional(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  bgColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  badge: z.string().trim().max(30).optional().or(z.literal("")),
  featured: z.boolean(),
  active: z.boolean(),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        size: z.enum(["S", "M", "L", "XL", "XXL"]),
        color: z.string().trim().min(1).max(40),
        sku: z.string().trim().min(2).max(60),
        stock: z.coerce.number().int().min(0).max(100000),
        priceOverride: z
          .union([z.coerce.number().int().min(1).max(1000000), z.literal("")])
          .nullable()
          .optional(),
      }),
    )
    .min(1, "Add at least one variant."),
});

export const orderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
]);
