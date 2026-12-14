// Production backend: Firebase Firestore via the Admin SDK (server-only).
// Active only when FIREBASE_SERVICE_ACCOUNT_JSON is set (the full JSON
// string of the downloaded service-account key, pasted into Vercel env
// vars by MOON himself — never committed, never sent in chat).
// Firestore security rules stay locked (production mode); the Admin SDK
// bypasses rules from the server, so customers can never read/write the
// database directly.
//
// Collections:
//   products/{id}  product fields + embedded variants array
//   orders/{id}    order fields + embedded items array
//                  (doc id = SHA-256 of the idempotency key, so a
//                  retried checkout can never create a second order)
//   settings/{key} { value, updatedAt }

import { createHash, randomUUID } from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { deliveryFeeFor } from "@/lib/format";
import {
  orderFromDoc,
  orderToDoc,
  productFromDoc,
  productToDoc,
} from "@/lib/firestore-mapping";
import type {
  CheckoutInput,
  DashboardData,
  Order,
  Product,
  ProductInput,
  StoreRepo,
  VariantInput,
} from "@/lib/store-types";

const globalForFirestore = globalThis as unknown as { firestore?: Firestore };

function db(): Firestore {
  if (globalForFirestore.firestore) return globalForFirestore.firestore;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_JSON is not set; Firestore backend unavailable.",
    );
  }
  let serviceAccount: Record<string, string>;
  try {
    serviceAccount = JSON.parse(raw) as Record<string, string>;
  } catch {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON. Paste the full contents of the downloaded service-account file.",
    );
  }
  // Some dashboards escape newlines in the private key; restore them.
  if (serviceAccount.private_key) {
    serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
  }
  const app =
    getApps()[0] ??
    initializeApp({ credential: cert(serviceAccount) });
  const firestore = getFirestore(app);
  globalForFirestore.firestore = firestore;
  return firestore;
}

async function allProducts(): Promise<Product[]> {
  const snap = await db().collection("products").get();
  return snap.docs
    .map((doc) => productFromDoc(doc.id, doc.data()))
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

async function allOrders(): Promise<Order[]> {
  const snap = await db().collection("orders").get();
  return snap.docs
    .map((doc) => orderFromDoc(doc.id, doc.data()))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

function orderDocId(idempotencyKey: string): string {
  return createHash("sha256").update(idempotencyKey).digest("hex");
}

export const firestoreRepo: StoreRepo = {
  listProducts: allProducts,

  async getProductById(id) {
    const doc = await db().collection("products").doc(id).get();
    return doc.exists ? productFromDoc(doc.id, doc.data() ?? {}) : null;
  },

  async getProductBySlug(slug) {
    const snap = await db()
      .collection("products")
      .where("slug", "==", slug)
      .limit(1)
      .get();
    const doc = snap.docs[0];
    return doc ? productFromDoc(doc.id, doc.data()) : null;
  },

  async saveProduct(productId, data: ProductInput, variants: VariantInput[]) {
    const firestore = db();
    const now = new Date();
    const id = productId ?? randomUUID();
    await firestore.runTransaction(async (tx) => {
      const productsSnap = await tx.get(firestore.collection("products"));
      const existing = productsSnap.docs.map((doc) =>
        productFromDoc(doc.id, doc.data()),
      );
      // Same uniqueness rules the SQLite schema enforced.
      for (const other of existing) {
        if (other.id === id) continue;
        if (other.slug === data.slug) {
          throw new Error("Unique constraint failed: slug");
        }
        const otherSkus = new Set(other.variants.map((v) => v.sku));
        if (variants.some((v) => otherSkus.has(v.sku))) {
          throw new Error("Unique constraint failed: sku");
        }
      }
      const previous = existing.find((p) => p.id === id);
      if (productId && !previous) {
        throw new Error("Product not found.");
      }
      const previousVariantIds = new Set(
        (previous?.variants ?? []).map((v) => v.id),
      );
      const product: Product = {
        ...data,
        id,
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
        variants: variants.map((v) => ({
          id: v.id && previousVariantIds.has(v.id) ? v.id : randomUUID(),
          productId: id,
          size: v.size,
          color: v.color,
          sku: v.sku,
          stock: v.stock,
          priceOverride: v.priceOverride,
        })),
      };
      tx.set(firestore.collection("products").doc(id), productToDoc(product));
    });
    return id;
  },

  async deleteProduct(productId) {
    await db().collection("products").doc(productId).delete();
  },

  async listOrders(status) {
    const orders = await allOrders();
    return status ? orders.filter((o) => o.status === status) : orders;
  },

  async getOrderById(id) {
    const doc = await db().collection("orders").doc(id).get();
    return doc.exists ? orderFromDoc(doc.id, doc.data() ?? {}) : null;
  },

  async getOrderByNumber(orderNumber) {
    const snap = await db()
      .collection("orders")
      .where("orderNumber", "==", orderNumber)
      .limit(1)
      .get();
    const doc = snap.docs[0];
    return doc ? orderFromDoc(doc.id, doc.data()) : null;
  },

  async getOrderByIdempotencyKey(key) {
    const doc = await db().collection("orders").doc(orderDocId(key)).get();
    return doc.exists ? orderFromDoc(doc.id, doc.data() ?? {}) : null;
  },

  async placeOrder(input: CheckoutInput) {
    const firestore = db();
    const orderRef = firestore
      .collection("orders")
      .doc(orderDocId(input.idempotencyKey));

    return firestore.runTransaction(async (tx) => {
      // Idempotent: a retried submit returns the original order.
      const existingDoc = await tx.get(orderRef);
      if (existingDoc.exists) {
        return orderFromDoc(existingDoc.id, existingDoc.data() ?? {});
      }

      const productsSnap = await tx.get(firestore.collection("products"));
      const products = productsSnap.docs.map((doc) =>
        productFromDoc(doc.id, doc.data()),
      );
      const byVariant = new Map<string, { product: Product; variant: Product["variants"][number] }>();
      for (const product of products) {
        for (const variant of product.variants) {
          byVariant.set(variant.id, { product, variant });
        }
      }
      if ([...input.wanted.keys()].some((id) => !byVariant.has(id))) {
        throw new Error("One item in your cart is no longer available.");
      }

      let subtotal = 0;
      const lines = [...input.wanted.entries()].map(([variantId, quantity]) => {
        const { product, variant } = byVariant.get(variantId)!;
        if (!product.active) {
          throw new Error(`"${product.name}" is no longer available.`);
        }
        if (variant.stock < quantity) {
          throw new Error(
            `Only ${variant.stock} left of ${product.name} (${variant.color}, ${variant.size}). Please reduce the quantity.`,
          );
        }
        const unitPrice = variant.priceOverride ?? product.price;
        subtotal += unitPrice * quantity;
        return { product, variant, quantity, unitPrice };
      });

      const deliveryFee = deliveryFeeFor(subtotal, lines.map((l) => l.product.deliveryCharge ?? 250));
      const now = new Date();

      // Decrement stock inside the same transaction: if two customers
      // race for the last piece, Firestore retries one transaction and
      // the stock re-check above fails it cleanly.
      const touched = new Map<string, Product>();
      for (const line of lines) {
        const product = touched.get(line.product.id) ?? line.product;
        const variant = product.variants.find((v) => v.id === line.variant.id)!;
        variant.stock -= line.quantity;
        product.updatedAt = now;
        touched.set(product.id, product);
      }
      for (const product of touched.values()) {
        tx.set(
          firestore.collection("products").doc(product.id),
          productToDoc(product),
        );
      }

      const order: Order = {
        id: orderRef.id,
        orderNumber: input.orderNumber,
        idempotencyKey: input.idempotencyKey,
        customerName: input.customerName,
        phone: input.phone,
        city: input.city,
        address: input.address,
        notes: input.notes,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        paymentMethod: "cod",
        status: "pending",
        notificationStatus: "pending_setup",
        notificationError: null,
        notifiedAt: null,
        createdAt: now,
        updatedAt: now,
        items: lines.map((line) => ({
          id: randomUUID(),
          orderId: orderRef.id,
          variantId: line.variant.id,
          productName: line.product.name,
          size: line.variant.size,
          color: line.variant.color,
          unitPrice: line.unitPrice,
          quantity: line.quantity,
        })),
      };
      tx.set(orderRef, orderToDoc(order));
      return order;
    });
  },

  async updateOrderStatus(orderId, status) {
    const firestore = db();
    const orderRef = firestore.collection("orders").doc(orderId);
    return firestore.runTransaction(async (tx) => {
      const orderDoc = await tx.get(orderRef);
      if (!orderDoc.exists) return false;
      const order = orderFromDoc(orderDoc.id, orderDoc.data() ?? {});

      // Cancelling returns stock once; un-cancelling takes it again.
      const delta =
        order.status !== "cancelled" && status === "cancelled"
          ? 1
          : order.status === "cancelled" && status !== "cancelled"
            ? -1
            : 0;
      if (delta !== 0) {
        const productsSnap = await tx.get(firestore.collection("products"));
        const products = productsSnap.docs.map((doc) =>
          productFromDoc(doc.id, doc.data()),
        );
        const touched = new Map<string, Product>();
        for (const item of order.items) {
          if (!item.variantId) continue;
          for (const product of products) {
            const variant = product.variants.find((v) => v.id === item.variantId);
            if (variant) {
              variant.stock += delta * item.quantity;
              product.updatedAt = new Date();
              touched.set(product.id, product);
              break;
            }
          }
        }
        for (const product of touched.values()) {
          tx.set(
            firestore.collection("products").doc(product.id),
            productToDoc(product),
          );
        }
      }

      order.status = status;
      order.updatedAt = new Date();
      tx.set(orderRef, orderToDoc(order));
      return true;
    });
  },

  async updateOrderNotification(orderId, fields) {
    await db()
      .collection("orders")
      .doc(orderId)
      .update({ ...fields, updatedAt: new Date() });
  },

  async getDashboard(startOfToday): Promise<DashboardData> {
    const [products, orders] = await Promise.all([allProducts(), allOrders()]);
    const lowStock = products
      .flatMap((product) =>
        product.variants
          .filter((v) => v.stock <= 5)
          .map((v) => ({ ...v, product: { name: product.name, slug: product.slug } })),
      )
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 10);
    return {
      recentOrders: orders.slice(0, 6),
      productCount: products.length,
      lowStock,
      todayOrders: orders.filter((o) => o.createdAt >= startOfToday).length,
      revenue: orders
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + o.total, 0),
      orderCount: orders.length,
      pendingCount: orders.filter((o) => o.status === "pending").length,
    };
  },

  async getSetting(key) {
    const doc = await db().collection("settings").doc(key).get();
    const value = doc.data()?.value;
    return typeof value === "string" ? value : null;
  },

  async upsertSetting(key, value) {
    await db()
      .collection("settings")
      .doc(key)
      .set({ value, updatedAt: new Date() });
  },
};
