// Local backend: Prisma + SQLite. Used whenever
// FIREBASE_SERVICE_ACCOUNT_JSON is not set, so laptop testing is
// exactly as before. Server-only — never import from client components.

import { prisma } from "@/lib/db";
import { deliveryFeeFor } from "@/lib/format";
import type {
  CheckoutInput,
  DashboardData,
  Order,
  Product,
  ProductInput,
  StoreRepo,
  VariantInput,
} from "@/lib/store-types";
import { sortVariants } from "@/lib/store-types";

const productInclude = { variants: true } as const;
const orderInclude = { items: true } as const;

function toProduct(p: {
  variants: Product["variants"];
  [key: string]: unknown;
}): Product {
  let images: string[] = [];
  try {
    const parsed = JSON.parse(String(p.images ?? "[]"));
    if (Array.isArray(parsed)) images = parsed.filter((x) => typeof x === "string");
  } catch { /* keep empty */ }
  const imageUrl = String(p.imageUrl ?? "");
  if (images.length === 0 && imageUrl) images = [imageUrl];
  return { ...(p as Product), images, variants: sortVariants(p.variants) };
}

async function placeOrderTx(input: CheckoutInput): Promise<Order> {
  const order = await prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: orderInclude,
    });
    if (existing) return existing;
    const variants = await tx.productVariant.findMany({
      where: { id: { in: [...input.wanted.keys()] } },
      include: { product: true },
    });
    if (variants.length !== input.wanted.size) {
      throw new Error("One item in your cart is no longer available.");
    }

    let subtotal = 0;
    const lines = variants.map((variant) => {
      const quantity = input.wanted.get(variant.id) ?? 0;
      if (!variant.product.active) {
        throw new Error(`"${variant.product.name}" is no longer available.`);
      }
      if (variant.stock < quantity) {
        throw new Error(
          `Only ${variant.stock} left of ${variant.product.name} (${variant.color}, ${variant.size}). Please reduce the quantity.`,
        );
      }
      const unitPrice = variant.priceOverride ?? variant.product.price;
      subtotal += unitPrice * quantity;
      return { variant, quantity, unitPrice };
    });

    const deliveryFee = deliveryFeeFor(subtotal, lines.map((l) => (l.variant.product as { deliveryCharge?: number }).deliveryCharge ?? 250));

    for (const line of lines) {
      const updated = await tx.productVariant.updateMany({
        where: { id: line.variant.id, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });
      if (updated.count !== 1) {
        throw new Error(
          `"${line.variant.product.name}" just sold out. Please review your cart.`,
        );
      }
    }

    return tx.order.create({
      data: {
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
        items: {
          create: lines.map((line) => ({
            variantId: line.variant.id,
            productName: line.variant.product.name,
            size: line.variant.size,
            color: line.variant.color,
            unitPrice: line.unitPrice,
            quantity: line.quantity,
          })),
        },
      },
      include: orderInclude,
    });
  });
  return order as Order;
}

export const prismaRepo: StoreRepo = {
  async listProducts() {
    const products = await prisma.product.findMany({
      include: productInclude,
      orderBy: { createdAt: "asc" },
    });
    return products.map(toProduct);
  },

  async getProductById(id) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: productInclude,
    });
    return product ? toProduct(product) : null;
  },

  async getProductBySlug(slug) {
    const product = await prisma.product.findFirst({
      where: { slug },
      include: productInclude,
    });
    return product ? toProduct(product) : null;
  },

  async saveProduct(productId, data: ProductInput, variants: VariantInput[]) {
    return prisma.$transaction(async (tx) => {
      const { images, ...rest } = data;
      const row = { ...rest, images: JSON.stringify(images) };
      const product = productId
        ? await tx.product.update({ where: { id: productId }, data: row })
        : await tx.product.create({ data: row });

      const keepIds: string[] = [];
      for (const v of variants) {
        const variantData = {
          size: v.size,
          color: v.color,
          sku: v.sku,
          stock: v.stock,
          priceOverride: v.priceOverride,
        };
        if (v.id) {
          const updated = await tx.productVariant.updateMany({
            where: { id: v.id, productId: product.id },
            data: variantData,
          });
          if (updated.count === 1) {
            keepIds.push(v.id);
            continue;
          }
        }
        const created = await tx.productVariant.create({
          data: { ...variantData, productId: product.id },
        });
        keepIds.push(created.id);
      }
      await tx.productVariant.deleteMany({
        where: { productId: product.id, id: { notIn: keepIds } },
      });
      return product.id;
    });
  },

  async deleteProduct(productId) {
    await prisma.product.delete({ where: { id: productId } });
  },

  async listOrders(status) {
    const orders = await prisma.order.findMany({
      where: { ...(status ? { status } : {}) },
      include: orderInclude,
      orderBy: { createdAt: "desc" },
    });
    return orders as Order[];
  },

  async getOrderById(id) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });
    return order as Order | null;
  },

  async getOrderByNumber(orderNumber) {
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: orderInclude,
    });
    return order as Order | null;
  },

  async getOrderByIdempotencyKey(key) {
    const order = await prisma.order.findUnique({
      where: { idempotencyKey: key },
      include: orderInclude,
    });
    return order as Order | null;
  },

  async placeOrder(input: CheckoutInput) {
    try {
      return await placeOrderTx(input);
    } catch (error) {
      // A concurrent retry lost the race on the unique idempotency key;
      // its transaction (including stock decrement) rolled back, so
      // return the original order instead of an error.
      const existing = await prismaRepo.getOrderByIdempotencyKey(input.idempotencyKey);
      if (existing) return existing;
      throw error;
    }
  },

  async updateOrderStatus(orderId, status) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: orderInclude,
    });
    if (!order) return false;

    await prisma.$transaction(async (tx) => {
      // Cancelling returns stock once; un-cancelling takes it again.
      const delta =
        order.status !== "cancelled" && status === "cancelled"
          ? 1
          : order.status === "cancelled" && status !== "cancelled"
            ? -1
            : 0;
      if (delta !== 0) {
        for (const item of order.items) {
          if (item.variantId) {
            await tx.productVariant.updateMany({
              where: { id: item.variantId },
              data: { stock: { increment: delta * item.quantity } },
            });
          }
        }
      }
      await tx.order.update({ where: { id: orderId }, data: { status } });
    });
    return true;
  },

  async updateOrderNotification(orderId, fields) {
    await prisma.order.update({ where: { id: orderId }, data: fields });
  },

  async getDashboard(startOfToday): Promise<DashboardData> {
    const [recentOrders, productCount, lowStock, todayOrders] =
      await Promise.all([
        prisma.order.findMany({
          orderBy: { createdAt: "desc" },
          take: 6,
          include: orderInclude,
        }),
        prisma.product.count(),
        prisma.productVariant.findMany({
          where: { stock: { lte: 5 } },
          include: { product: { select: { name: true, slug: true } } },
          orderBy: { stock: "asc" },
          take: 10,
        }),
        prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
      ]);
    const [revenueAgg, orderCount, pendingCount] = await Promise.all([
      prisma.order.aggregate({
        where: { status: { not: "cancelled" } },
        _sum: { total: true },
      }),
      prisma.order.count(),
      prisma.order.count({ where: { status: "pending" } }),
    ]);
    return {
      recentOrders: recentOrders as Order[],
      productCount,
      lowStock,
      todayOrders,
      revenue: revenueAgg._sum.total ?? 0,
      orderCount,
      pendingCount,
    };
  },

  async getSetting(key) {
    const setting = await prisma.storeSetting.findUnique({ where: { key } });
    return setting?.value ?? null;
  },

  async upsertSetting(key, value) {
    await prisma.storeSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  },
};
