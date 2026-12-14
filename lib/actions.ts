"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { repo } from "@/lib/repo";
import {
  checkAdminPassword,
  checkAdminUsername,
  clearAdminCookie,
  requireAdmin,
  setAdminCookie,
} from "@/lib/auth";
import { checkoutSchema, orderStatusSchema, productSchema } from "@/lib/validation";
import { slugify } from "@/lib/format";
import { sendOrderNotification } from "@/lib/notify";
import {
  MARQUEE_SETTING_KEY,
  MAX_MARQUEE_LINES,
  MAX_MARQUEE_LINE_LENGTH,
} from "@/lib/marquee-lines";

export type ActionState = { error?: string; orderNumber?: string; phone?: string };

function newOrderNumber(): string {
  return `SW-${randomBytes(4).toString("hex").toUpperCase()}`;
}

/** Guest COD checkout. Prices and stock are re-checked on the server. */
export async function placeOrder(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "Your cart could not be read. Please refresh and try again." };
  }

  const parsed = checkoutSchema.safeParse({
    customerName: formData.get("customerName"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    address: formData.get("address"),
    notes: formData.get("notes") ?? "",
    idempotencyKey: formData.get("idempotencyKey"),
    items,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }
  const input = parsed.data;

  // Idempotent: a retried submit returns the original order.
  const existing = await repo.getOrderByIdempotencyKey(input.idempotencyKey);
  if (existing) return { orderNumber: existing.orderNumber, phone: existing.phone };

  // Merge duplicate variant lines.
  const wanted = new Map<string, number>();
  for (const item of input.items) {
    wanted.set(item.variantId, Math.min(10, (wanted.get(item.variantId) ?? 0) + item.quantity));
  }

  try {
    const order = await repo.placeOrder({
      customerName: input.customerName,
      phone: input.phone,
      city: input.city,
      address: input.address,
      notes: input.notes || null,
      idempotencyKey: input.idempotencyKey,
      wanted,
      orderNumber: newOrderNumber(),
    });

    // Notify the merchant on WhatsApp (backend). Failure never fails the order,
    // and the customer stays on the website — no WhatsApp redirect.
    await sendOrderNotification(order.id).catch((error) =>
      console.error("[notify] Unexpected notification error:", error),
    );

    revalidatePath("/madminh");
    revalidatePath("/madminh/orders");
    revalidatePath("/shop");
    return { orderNumber: order.orderNumber, phone: order.phone };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "We could not place your order. Please try again.",
    };
  }
}

/* ---------------- Admin ---------------- */

type LoginGuard = { fails: number; level: number; lockedUntil: number };
const LOCK_MINUTES = [5, 10, 60];

async function loginGuardKey(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  return `adminLoginGuard:${createHash("sha256").update(ip).digest("hex").slice(0, 24)}`;
}

export async function adminLogin(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");
  const key = await loginGuardKey();
  let guard: LoginGuard = { fails: 0, level: 0, lockedUntil: 0 };
  try {
    const raw = await repo.getSetting(key);
    if (raw) guard = { ...guard, ...(JSON.parse(raw) as Partial<LoginGuard>) };
  } catch { /* guard storage unavailable: still check credentials below */ }

  const now = Date.now();
  if (guard.lockedUntil > now) {
    const mins = Math.max(1, Math.ceil((guard.lockedUntil - now) / 60000));
    return { error: `Too many wrong attempts. Please try again in ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  if (!checkAdminUsername(username) || !checkAdminPassword(password)) {
    guard.fails += 1;
    if (guard.fails >= 3) {
      const mins = LOCK_MINUTES[Math.min(guard.level, LOCK_MINUTES.length - 1)];
      guard = { fails: 0, level: guard.level + 1, lockedUntil: now + mins * 60000 };
      try { await repo.upsertSetting(key, JSON.stringify(guard)); } catch { /* ignore */ }
      return { error: `Too many wrong attempts. Please try again in ${mins} minutes.` };
    }
    try { await repo.upsertSetting(key, JSON.stringify(guard)); } catch { /* ignore */ }
    return { error: "Incorrect username or password. Please try again." };
  }

  try { await repo.upsertSetting(key, JSON.stringify({ fails: 0, level: 0, lockedUntil: 0 })); } catch { /* ignore */ }
  await setAdminCookie();
  redirect("/madminh");
}

export async function adminLogout(): Promise<void> {
  await clearAdminCookie();
  redirect("/madminh/login");
}

function parseVariants(formData: FormData) {
  try {
    return JSON.parse(String(formData.get("variants") ?? "[]"));
  } catch {
    return null;
  }
}

export async function saveProduct(
  productId: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const variants = parseVariants(formData);
  if (!variants) return { error: "Variants could not be read." };

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    details: formData.get("details") ?? "",
    category: formData.get("category"),
    price: formData.get("price"),
    deliveryCharge: formData.get("deliveryCharge") ?? 250,
    compareAtPrice: formData.get("compareAtPrice") ?? "",
    imageUrl: formData.get("imageUrl"),
    images: (() => { try { return JSON.parse(String(formData.get("images") ?? "[]")); } catch { return []; } })(),
    color: formData.get("color"),
    bgColor: formData.get("bgColor"),
    badge: formData.get("badge") ?? "",
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
    variants,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the product form." };
  }
  const input = parsed.data;

  const combos = new Set<string>();
  const skus = new Set<string>();
  for (const v of input.variants) {
    const combo = `${v.size}|${v.color.toLowerCase()}`;
    if (combos.has(combo)) return { error: `Duplicate variant: ${v.color} / ${v.size}.` };
    if (skus.has(v.sku)) return { error: `Duplicate SKU: ${v.sku}.` };
    combos.add(combo);
    skus.add(v.sku);
  }

  const data = {
    name: input.name,
    slug: input.slug || slugify(input.name),
    description: input.description,
    details: input.details ?? "",
    category: input.category,
    price: input.price,
    deliveryCharge: input.deliveryCharge ?? 250,
    compareAtPrice:
      input.compareAtPrice === "" || input.compareAtPrice === undefined
        ? null
        : input.compareAtPrice,
    imageUrl: input.images?.[0] || input.imageUrl,
    images: input.images?.length ? input.images : [input.imageUrl],
    color: input.color,
    bgColor: input.bgColor,
    badge: input.badge || null,
    featured: input.featured,
    active: input.active,
  };

  try {
    await repo.saveProduct(
      productId,
      data,
      input.variants.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        sku: `${data.slug}-${v.color}-${v.size}`.toUpperCase().replace(/[^A-Z0-9]+/g, "-").slice(0, 60),
        stock: v.stock,
        priceOverride:
          v.priceOverride === "" || v.priceOverride === undefined
            ? null
            : v.priceOverride,
      })),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Unique constraint")) {
      return { error: "Slug or SKU already exists. Please use a unique slug and SKUs." };
    }
    return { error: "Could not save the product. Please check the form and try again." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/products/${data.slug}`);
  revalidatePath("/madminh/products");
  redirect("/madminh/products");
}

export async function deleteProduct(productId: string): Promise<void> {
  await requireAdmin();
  await repo.deleteProduct(productId);
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/madminh/products");
  redirect("/madminh/products");
}

export async function retryOrderNotification(orderId: string): Promise<void> {
  await requireAdmin();
  await sendOrderNotification(orderId);
  revalidatePath("/madminh");
  revalidatePath("/madminh/orders");
  revalidatePath(`/madminh/orders/${orderId}`);
}

export async function updateOrderStatus(
  orderId: string,
  formData: FormData,
): Promise<void> {
  await requireAdmin();
  const status = orderStatusSchema.parse(formData.get("status"));
  const found = await repo.updateOrderStatus(orderId, status);
  if (!found) redirect("/madminh/orders");

  revalidatePath("/madminh");
  revalidatePath("/madminh/orders");
  revalidatePath(`/madminh/orders/${orderId}`);
  revalidatePath("/shop");
}

/** Save the home page scrolling headline (marquee) lines from admin Settings. */
export async function saveMarqueeLines(
  lines: string[],
): Promise<{ error?: string; lines?: string[] }> {
  await requireAdmin();

  const cleaned = (Array.isArray(lines) ? lines : [])
    .map((line) => String(line ?? "").trim())
    .filter(Boolean);

  if (cleaned.length === 0) {
    return { error: "Add at least one line for the scrolling headline." };
  }
  if (cleaned.length > MAX_MARQUEE_LINES) {
    return { error: `Keep it to ${MAX_MARQUEE_LINES} lines or fewer.` };
  }
  if (cleaned.some((line) => line.length > MAX_MARQUEE_LINE_LENGTH)) {
    return {
      error: `Each line must be ${MAX_MARQUEE_LINE_LENGTH} characters or fewer.`,
    };
  }

  try {
    await repo.upsertSetting(MARQUEE_SETTING_KEY, JSON.stringify(cleaned));
  } catch {
    return {
      error:
        "Could not save. If you just updated the store, run `npm run db:push` once in the project folder, then try again.",
    };
  }

  revalidatePath("/");
  revalidatePath("/madminh/settings");
  return { lines: cleaned };
}
