// Offline checks for the Firestore document mapping (no credentials
// needed):  npx tsx scripts/check-firestore-mapping.ts
import assert from "node:assert/strict";
import {
  orderFromDoc,
  orderToDoc,
  productFromDoc,
  productToDoc,
  toDate,
} from "../lib/firestore-mapping";
import type { Order, Product } from "../lib/store-types";

// Timestamp-like values (Firestore Timestamp, {seconds}, ISO, millis).
assert.equal(toDate({ toDate: () => new Date(1234) }).getTime(), 1234);
assert.equal(toDate({ seconds: 2 }).getTime(), 2000);
assert.equal(toDate("2026-12-12T00:00:00.000Z").getUTCFullYear(), 2026);
assert.equal(toDate(5000).getTime(), 5000);
assert.equal(toDate("garbage").getTime(), 0);

const product: Product = {
  id: "cloud-classic-hoodie",
  name: "Cloud Classic Hoodie",
  slug: "cloud-classic-hoodie",
  description: "d",
  details: "details",
  category: "Pullover",
  price: 4499,
  compareAtPrice: 5499,
  deliveryCharge: 250,
  imageUrl: "/products/cloud-classic.svg", images: ["/products/cloud-classic.svg"],
  color: "#f1efe9",
  bgColor: "#e9e6ff",
  badge: "BESTSELLER",
  featured: true,
  active: true,
  createdAt: new Date("2026-12-12T10:00:00Z"),
  updatedAt: new Date("2026-12-12T11:00:00Z"),
  variants: [
    {
      id: "v1",
      productId: "cloud-classic-hoodie",
      size: "M",
      color: "Stone",
      sku: "SW-1",
      stock: 12,
      priceOverride: null,
    },
    {
      id: "v2",
      productId: "cloud-classic-hoodie",
      size: "L",
      color: "Off White",
      sku: "SW-2",
      stock: 0,
      priceOverride: 3999,
    },
  ],
};
const productDoc = productToDoc(product);
assert.equal("id" in productDoc, false);
const roundTripped = productFromDoc(product.id, productDoc);
assert.equal(roundTripped.name, product.name);
assert.equal(roundTripped.price, 4499);
assert.equal(roundTripped.compareAtPrice, 5499);
assert.equal(roundTripped.createdAt.getTime(), product.createdAt.getTime());
// Variants come back sorted by colour then size, productId restored.
assert.deepEqual(
  roundTripped.variants.map((v) => v.id),
  ["v2", "v1"],
);
assert.equal(roundTripped.variants[0].productId, product.id);
assert.equal(roundTripped.variants[0].priceOverride, 3999);
assert.equal(roundTripped.variants[1].priceOverride, null);

// Sparse/legacy docs get safe defaults instead of crashing pages.
const sparse = productFromDoc("x", { name: "X", price: 100 });
assert.equal(sparse.active, true);
assert.equal(sparse.category, "Hoodies");
assert.deepEqual(sparse.variants, []);
assert.equal(sparse.badge, null);

const order: Order = {
  id: "abc",
  orderNumber: "SW-TEST1234",
  idempotencyKey: "key-12345678",
  customerName: "Test Customer",
  phone: "03001234567",
  city: "Narowal",
  address: "Street 1",
  notes: null,
  subtotal: 8998,
  deliveryFee: 0,
  total: 8998,
  paymentMethod: "cod",
  status: "pending",
  notificationStatus: "pending_setup",
  notificationError: null,
  notifiedAt: null,
  createdAt: new Date("2026-12-12T12:00:00Z"),
  updatedAt: new Date("2026-12-12T12:00:00Z"),
  items: [
    {
      id: "i1",
      orderId: "abc",
      variantId: "v1",
      productName: "Cloud Classic Hoodie",
      size: "M",
      color: "Stone",
      unitPrice: 4499,
      quantity: 2,
    },
  ],
};
const orderDoc = orderToDoc(order);
assert.equal("id" in orderDoc, false);
const orderBack = orderFromDoc(order.id, orderDoc);
assert.deepEqual(orderBack, order);
assert.equal(orderFromDoc("y", {}).status, "pending");
assert.equal(orderFromDoc("y", {}).notifiedAt, null);

console.log("Firestore mapping checks passed.");
