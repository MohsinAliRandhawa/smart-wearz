// Pure mapping between Firestore documents and the shared domain types.
// Kept free of firebase-admin imports so it can be unit-tested without
// credentials. Firestore layout:
//   products/{id}  product fields + variants: [...] embedded array
//   orders/{id}    order fields   + items: [...] embedded array
//   settings/{key} { value: string, updatedAt }
// Variants/items are embedded (not subcollections) so a checkout or a
// stock restore touches one document per product/order inside a single
// Firestore transaction — no cross-collection joins.

import type { Order, Product } from "@/lib/store-types";
import { sortVariants } from "@/lib/store-types";

type Doc = Record<string, unknown>;

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}
function num(v: unknown, fallback = 0): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}
function numOrNull(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function strOrNull(v: unknown): string | null {
  return typeof v === "string" && v !== "" ? v : null;
}

/** Accepts a Firestore Timestamp, a Date, epoch millis, or an ISO string. */
export function toDate(v: unknown): Date {
  if (v instanceof Date) return v;
  if (typeof v === "number") return new Date(v);
  if (typeof v === "string") {
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d;
  }
  if (v && typeof v === "object") {
    const maybe = v as { toDate?: unknown; seconds?: unknown; _seconds?: unknown };
    if (typeof maybe.toDate === "function") {
      return (maybe.toDate as () => Date).call(v);
    }
    const seconds =
      typeof maybe.seconds === "number"
        ? maybe.seconds
        : typeof maybe._seconds === "number"
          ? maybe._seconds
          : null;
    if (seconds !== null) return new Date(seconds * 1000);
  }
  return new Date(0);
}

function toDateOrNull(v: unknown): Date | null {
  if (v === null || v === undefined) return null;
  const d = toDate(v);
  return d.getTime() === 0 ? null : d;
}

export function productFromDoc(id: string, data: Doc): Product {
  const rawVariants = Array.isArray(data.variants) ? data.variants : [];
  const variants = rawVariants
    .filter((v): v is Doc => !!v && typeof v === "object")
    .map((v) => ({
      id: str(v.id),
      productId: id,
      size: str(v.size),
      color: str(v.color),
      sku: str(v.sku),
      stock: num(v.stock),
      priceOverride: numOrNull(v.priceOverride),
    }));
  return {
    id,
    name: str(data.name),
    slug: str(data.slug),
    description: str(data.description),
    details: str(data.details),
    category: str(data.category, "Hoodies"),
    price: num(data.price),
    compareAtPrice: numOrNull(data.compareAtPrice),
    deliveryCharge: typeof data.deliveryCharge === "number" ? data.deliveryCharge : 250,
    imageUrl: str(data.imageUrl, "/products/cloud-classic.svg"),
    images: Array.isArray(data.images)
      ? data.images.filter((x): x is string => typeof x === "string")
      : [str(data.imageUrl, "/products/cloud-classic.svg")],
    color: str(data.color, "#9fb8a0"),
    bgColor: str(data.bgColor, "#e5f0e4"),
    badge: strOrNull(data.badge),
    featured: data.featured === true,
    active: data.active !== false,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    variants: sortVariants(variants),
  };
}

/** Product document to write. Dates stay Date objects — the Admin SDK
 *  stores them as Firestore Timestamps. */
export function productToDoc(product: Product): Doc {
  const { variants, ...rest } = product;
  const doc: Doc = {
    ...rest,
    variants: variants.map((v) => {
      const variant: Doc = { ...v };
      delete variant.productId;
      return variant;
    }),
  };
  delete doc.id;
  return doc;
}

export function orderFromDoc(id: string, data: Doc): Order {
  const rawItems = Array.isArray(data.items) ? data.items : [];
  const items = rawItems
    .filter((i): i is Doc => !!i && typeof i === "object")
    .map((i, index) => ({
      id: str(i.id, `${id}-item-${index}`),
      orderId: id,
      variantId: strOrNull(i.variantId),
      productName: str(i.productName),
      size: str(i.size),
      color: str(i.color),
      unitPrice: num(i.unitPrice),
      quantity: num(i.quantity),
    }));
  return {
    id,
    orderNumber: str(data.orderNumber),
    idempotencyKey: str(data.idempotencyKey),
    customerName: str(data.customerName),
    phone: str(data.phone),
    city: str(data.city),
    address: str(data.address),
    notes: strOrNull(data.notes),
    subtotal: num(data.subtotal),
    deliveryFee: num(data.deliveryFee),
    total: num(data.total),
    paymentMethod: str(data.paymentMethod, "cod"),
    status: str(data.status, "pending"),
    notificationStatus: str(data.notificationStatus, "pending_setup"),
    notificationError: strOrNull(data.notificationError),
    notifiedAt: toDateOrNull(data.notifiedAt),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    items,
  };
}

export function orderToDoc(order: Order): Doc {
  const { items, ...rest } = order;
  const doc: Doc = {
    ...rest,
    items: items.map((i) => {
      const item: Doc = { ...i };
      delete item.orderId;
      return item;
    }),
  };
  delete doc.id;
  return doc;
}
