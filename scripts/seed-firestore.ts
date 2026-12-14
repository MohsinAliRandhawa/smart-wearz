// Seed the production Firestore database with the same 8 demo hoodies
// (80 variants) and default marquee lines as the local seed.
//
// Run ONCE after creating the Firebase project (safe to re-run):
//   FIREBASE_SERVICE_ACCOUNT_JSON='<paste full JSON>' npm run seed:firestore
// On Windows PowerShell:
//   $env:FIREBASE_SERVICE_ACCOUNT_JSON = Get-Content -Raw path\to\key.json
//   npm run seed:firestore
//
// Idempotent: product documents use the slug as their ID and variants use
// deterministic IDs, so re-running never duplicates. Existing variant
// stock and edited marquee lines are kept, and orders are never touched.

import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { DEFAULT_MARQUEE_LINES, MARQUEE_SETTING_KEY } from "../lib/marquee-lines";
import { SEED_PRODUCTS, SEED_SIZES, seedSkuFor } from "../lib/seed-products";
import { productFromDoc, productToDoc } from "../lib/firestore-mapping";
import type { Product } from "../lib/store-types";

function variantId(slug: string, color: string, size: string): string {
  return `${slug}-${color.toLowerCase().replace(/\s+/g, "-")}-${size.toLowerCase()}`;
}

async function main() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    console.error(
      "FIREBASE_SERVICE_ACCOUNT_JSON is not set. Set it to the full contents " +
        "of the downloaded service-account JSON file, then run again. " +
        "Never commit that file or send it in chat.",
    );
    process.exit(1);
  }
  const serviceAccount = JSON.parse(raw) as Record<string, string>;
  if (serviceAccount.private_key) {
    serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
  }
  initializeApp({ credential: cert(serviceAccount) });
  const db = getFirestore();

  for (const [index, p] of SEED_PRODUCTS.entries()) {
    const { colors, stockPerVariant, ...data } = p;
    const ref = db.collection("products").doc(p.slug);
    const existingDoc = await ref.get();
    const existing = existingDoc.exists
      ? productFromDoc(existingDoc.id, existingDoc.data() ?? {})
      : null;

    const seedVariants: Product["variants"] = colors.flatMap((color) =>
      SEED_SIZES.map((size) => ({
        id: variantId(p.slug, color, size),
        productId: p.slug,
        size,
        color,
        sku: seedSkuFor(p.slug, size, color),
        // A couple of demo variants start low/out of stock on purpose.
        stock:
          size === "XXL" && color === colors[1]
            ? 0
            : size === "S"
              ? Math.max(2, stockPerVariant - 6)
              : stockPerVariant,
        priceOverride: null,
      })),
    );

    // Keep variants already in Firestore (their stock may have changed
    // from real orders); only add seed variants that are missing.
    const existingById = new Map(
      (existing?.variants ?? []).map((v) => [v.id, v]),
    );
    const variants = [
      ...(existing?.variants ?? []),
      ...seedVariants.filter((v) => !existingById.has(v.id)),
    ];

    const now = new Date();
    const product: Product = {
      id: p.slug,
      name: data.name,
      slug: data.slug,
      description: data.description,
      details: data.details,
      category: data.category,
      price: data.price,
      compareAtPrice: data.compareAtPrice ?? null,
      deliveryCharge: 250,
      imageUrl: data.imageUrl,
      images: [data.imageUrl],
      color: data.color,
      bgColor: data.bgColor,
      badge: data.badge ?? null,
      featured: data.featured ?? false,
      active: true,
      // Stagger createdAt so catalog order matches the local seed order.
      createdAt: existing?.createdAt ?? new Date(now.getTime() + index),
      updatedAt: now,
      variants,
    };
    await ref.set(productToDoc(product));
    console.log(
      `${existing ? "Updated" : "Seeded"} ${p.name} (${variants.length} variants)`,
    );
  }

  const settingRef = db.collection("settings").doc(MARQUEE_SETTING_KEY);
  const setting = await settingRef.get();
  if (!setting.exists) {
    await settingRef.set({
      value: JSON.stringify(DEFAULT_MARQUEE_LINES),
      updatedAt: new Date(),
    });
    console.log("Seeded default scrolling headline lines.");
  } else {
    console.log("Scrolling headline lines already exist — kept as edited.");
  }

  const count = (await db.collection("products").get()).size;
  console.log(`Done. ${count} products in Firestore. Orders were not touched.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
