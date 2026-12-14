// One-time safe fix: change "400 GSM" to "300+ GSM" in product
// descriptions/details already saved in the database, and in the
// saved scrolling-headline lines if present. Nothing else is touched:
// prices, stock, orders and every other edit stay exactly as they are.
//
// Run once from the project folder:  node scripts/fix-gsm.mjs

import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

// Plain `node` does not load .env by itself (Next.js does), so read
// DATABASE_URL from .env when it is not already set.
if (!process.env.DATABASE_URL) {
  try {
    const env = readFileSync(new URL("../.env", import.meta.url), "utf8");
    for (const line of env.split("\n")) {
      const match = line.match(/^\s*DATABASE_URL\s*=\s*"?([^"\n]+)"?\s*$/);
      if (match) process.env.DATABASE_URL = match[1];
    }
  } catch {
    // Fall through: Prisma will report the missing DATABASE_URL clearly.
  }
}

const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    select: { id: true, name: true, description: true, details: true },
  });

  let changed = 0;
  for (const product of products) {
    const description = product.description.replaceAll("400 GSM", "300+ GSM");
    const details = product.details.replaceAll("400 GSM", "300+ GSM");
    if (description !== product.description || details !== product.details) {
      await prisma.product.update({
        where: { id: product.id },
        data: { description, details },
      });
      changed += 1;
      console.log(`Updated: ${product.name}`);
    }
  }

  // Scrolling headline lines, if they were saved from admin Settings.
  try {
    const setting = await prisma.storeSetting.findUnique({
      where: { key: "marqueeLines" },
    });
    if (setting && setting.value.includes("400 GSM")) {
      await prisma.storeSetting.update({
        where: { key: "marqueeLines" },
        data: { value: setting.value.replaceAll("400 GSM", "300+ GSM") },
      });
      console.log("Updated: scrolling headline lines");
    }
  } catch {
    // Settings table not created yet (db:push not run) — nothing to fix.
  }

  console.log(
    changed === 0
      ? "Done. No product descriptions needed changing."
      : `Done. ${changed} product(s) updated to 300+ GSM.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
