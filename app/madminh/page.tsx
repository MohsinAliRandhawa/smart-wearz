import Link from "next/link";
import { AlertTriangle, Banknote, Package, ShoppingCart, TrendingUp } from "lucide-react";
import { repo } from "@/lib/repo";
import { pkr } from "@/lib/format";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdmin();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const {
    recentOrders: orders,
    productCount,
    lowStock,
    todayOrders,
    revenue,
    orderCount,
    pendingCount,
  } = await repo.getDashboard(startOfToday);

  const stats = [
    { icon: Banknote, label: "Revenue (excl. cancelled)", value: pkr(revenue) },
    { icon: ShoppingCart, label: "Total orders", value: String(orderCount) },
    { icon: TrendingUp, label: "Orders today", value: String(todayOrders) },
    { icon: Package, label: "Products", value: String(productCount) },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-muted">
            {pendingCount > 0
              ? `${pendingCount} new ${pendingCount === 1 ? "order needs" : "orders need"} confirmation.`
              : "No new orders waiting. Everything is up to date."}
          </p>
        </div>
        <Link href="/madminh/products/new" className="btn btn-ac btn-sm">+ Add product</Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-6">
            <stat.icon size={24} className="h-5 w-5 text-accent sm:h-6 sm:w-6" aria-hidden />
            <p className="font-display mt-2 break-words text-xl sm:mt-3 sm:text-[28px] font-extrabold leading-tight">{stat.value}</p>
            <p className="text-[13px] text-muted sm:text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-7 grid items-start gap-4 sm:mt-10 sm:gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="overflow-hidden rounded-2xl border sm:rounded-3xl border-line bg-card">
          <div className="flex items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
            <h2 className="text-lg font-bold">Recent orders</h2>
            <Link href="/madminh/orders" className="text-sm font-semibold text-accent hover:underline">
              View all
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="px-6 pb-7 text-muted">
              No orders yet. Place a test order from the storefront to see it here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-y border-line text-xs uppercase tracking-wide text-muted">
                    <th className="px-4 sm:px-6 py-3">Order</th>
                    <th className="px-4 sm:px-6 py-3">Customer</th>
                    <th className="px-4 sm:px-6 py-3">Items</th>
                    <th className="px-4 sm:px-6 py-3">Total</th>
                    <th className="px-4 sm:px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-line last:border-0">
                      <td className="px-4 sm:px-6 py-3.5">
                        <Link href={`/madminh/orders/${order.id}`} className="font-bold text-accent hover:underline">
                          #{order.orderNumber}
                        </Link>
                        <span className="block text-xs text-muted">
                          {order.createdAt.toLocaleString("en-PK")}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-3.5">
                        {order.customerName}
                        <span className="block text-xs text-muted">{order.city}</span>
                      </td>
                      <td className="px-4 sm:px-6 py-3.5">
                        {order.items.reduce((sum, i) => sum + i.quantity, 0)}
                      </td>
                      <td className="px-4 sm:px-6 py-3.5 font-semibold">{pkr(order.total)}</td>
                      <td className="px-4 sm:px-6 py-3.5">
                        <span className="rounded-full bg-sel px-2.5 py-1 text-xs font-bold capitalize text-accent">
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-6">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold">
            <AlertTriangle size={20} className="h-[18px] w-[18px] text-accent2 sm:h-5 sm:w-5" aria-hidden /> Low stock
          </h2>
          {lowStock.length === 0 ? (
            <p className="mt-3 text-muted">All variants have healthy stock.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {lowStock.map((variant) => (
                <li key={variant.id} className="flex items-center justify-between gap-3 text-sm">
                  <span>
                    <span className="break-words font-semibold">{variant.product.name}</span>
                    <span className="block break-all text-muted">
                      {variant.color} · {variant.size} · {variant.sku}
                    </span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      variant.stock === 0 ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {variant.stock === 0 ? "Out" : `${variant.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/madminh/products" className="mt-5 inline-block text-sm font-semibold text-accent hover:underline">
            Manage stock →
          </Link>
        </section>
      </div>
    </>
  );
}
