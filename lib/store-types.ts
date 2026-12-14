// Shared domain types for the store data layer.
// Both backends (Prisma/SQLite locally, Firestore in production) return
// exactly these shapes so pages and components never branch on the backend.

export type Variant = {
  id: string;
  productId: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  priceOverride: number | null;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  details: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  deliveryCharge: number;
  imageUrl: string;
  images: string[];
  color: string;
  bgColor: string;
  badge: string | null;
  featured: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  variants: Variant[];
};

export type OrderItem = {
  id: string;
  orderId: string;
  variantId: string | null;
  productName: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  idempotencyKey: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  notes: string | null;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  status: string;
  notificationStatus: string;
  notificationError: string | null;
  notifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  items: OrderItem[];
};

export type ProductInput = {
  name: string;
  slug: string;
  description: string;
  details: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  deliveryCharge: number;
  imageUrl: string;
  images: string[];
  color: string;
  bgColor: string;
  badge: string | null;
  featured: boolean;
  active: boolean;
};

export type VariantInput = {
  id?: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  priceOverride: number | null;
};

export type CheckoutInput = {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  notes: string | null;
  idempotencyKey: string;
  /** variantId -> quantity (duplicates already merged by the caller). */
  wanted: Map<string, number>;
  orderNumber: string;
};

export type LowStockVariant = Variant & {
  product: { name: string; slug: string };
};

export type DashboardData = {
  recentOrders: Order[];
  productCount: number;
  lowStock: LowStockVariant[];
  todayOrders: number;
  revenue: number;
  orderCount: number;
  pendingCount: number;
};

/** The one data-layer contract every page/action talks to. */
export interface StoreRepo {
  /** All products (any active state), oldest first, variants sorted. */
  listProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | null>;
  getProductBySlug(slug: string): Promise<Product | null>;
  /** Create or update a product with its full variant list. Throws an
   *  error containing "Unique constraint" on duplicate slug/SKU. */
  saveProduct(
    productId: string | null,
    data: ProductInput,
    variants: VariantInput[],
  ): Promise<string>;
  deleteProduct(productId: string): Promise<void>;

  listOrders(status?: string): Promise<Order[]>;
  getOrderById(id: string): Promise<Order | null>;
  getOrderByNumber(orderNumber: string): Promise<Order | null>;
  getOrderByIdempotencyKey(key: string): Promise<Order | null>;
  /**
   * Place a COD order in one transaction: re-check price/stock on the
   * server, decrement stock, create the order. Idempotent — if the
   * idempotency key already has an order, that order is returned and
   * stock is not touched again.
   */
  placeOrder(input: CheckoutInput): Promise<Order>;
  /** Change order status; cancelling restores stock, un-cancelling
   *  takes it again. Returns false when the order does not exist. */
  updateOrderStatus(orderId: string, status: string): Promise<boolean>;
  updateOrderNotification(
    orderId: string,
    fields: {
      notificationStatus: string;
      notificationError: string | null;
      notifiedAt?: Date | null;
    },
  ): Promise<void>;

  getDashboard(startOfToday: Date): Promise<DashboardData>;

  getSetting(key: string): Promise<string | null>;
  upsertSetting(key: string, value: string): Promise<void>;
}

export function sortVariants<T extends { color: string; size: string }>(
  variants: T[],
): T[] {
  // Same ordering the Prisma queries used: colour, then size A-Z.
  return [...variants].sort(
    (a, b) => a.color.localeCompare(b.color) || a.size.localeCompare(b.size),
  );
}
