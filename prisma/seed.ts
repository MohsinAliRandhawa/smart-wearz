import { PrismaClient } from "@prisma/client";
import { DEFAULT_MARQUEE_LINES, MARQUEE_SETTING_KEY } from "../lib/marquee-lines";
import { SEED_PRODUCTS, SEED_SIZES, seedSkuFor } from "../lib/seed-products";

const prisma = new PrismaClient();

async function main() {
  for (const p of SEED_PRODUCTS) {
    const { colors, stockPerVariant, ...data } = p;
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: { ...data },
      create: { ...data },
    });
    for (const color of colors) {
      for (const size of SEED_SIZES) {
        const sku = seedSkuFor(p.slug, size, color);
        await prisma.productVariant.upsert({
          where: { sku },
          update: {},
          create: {
            productId: product.id,
            size,
            color,
            sku,
            // A couple of demo variants start low/out of stock on purpose.
            stock:
              size === "XXL" && color === colors[1]
                ? 0
                : size === "S"
                  ? Math.max(2, stockPerVariant - 6)
                  : stockPerVariant,
          },
        });
      }
    }
    console.log(`Seeded ${p.name}`);
  }
  // Default scrolling-headline lines for a fresh setup. `update: {}` means
  // re-running the seed never overwrites lines MOON edited in admin Settings.
  await prisma.storeSetting.upsert({
    where: { key: MARQUEE_SETTING_KEY },
    update: {},
    create: {
      key: MARQUEE_SETTING_KEY,
      value: JSON.stringify(DEFAULT_MARQUEE_LINES),
    },
  });
  console.log("Seeded default scrolling headline lines (existing lines kept).");

  const count = await prisma.product.count();
  console.log(`Done. ${count} products in database.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
