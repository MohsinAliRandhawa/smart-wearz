import Link from "next/link";
import { Pencil } from "lucide-react";
import { repo } from "@/lib/repo";
import { pkr } from "@/lib/format";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const STATUSES = ["", "pending", "confirmed", "shipped", "delivered", "cancelled"];

/** Digits only, with the country/trunk prefix removed: "+92 300-123 4567",
 *  "03001234567" and "3294489347" all become "3294489347". */
function normalizePhone(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length > 10) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

/** True when the query looks like a phone number (digits, spaces, dashes,
 *  brackets, optional leading +) with at least 4 digits — so the last 4-5
 *  digits of a customer's number are enough to find their order. */
function phoneQueryDigits(q: string): string {
  if (!/^\+?[\d\s()-]+$/.test(q)) return "";
  const digits = normalizePhone(q);
  return digits.length >= 4 ? digits : "";
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  await requireAdmin();
  const { status = "", q = "" } = await searchParams;

  const allOrders = await repo.listOrders(status || undefined);

  // Filter in JS so phone search can compare normalized digits: a stored
  // "+92 300-123 4567" must match searches like "03001234567", "300 123" or
  // just the last digits "9347". Order-number, name and city search stay.
  const needle = q.trim().toLowerCase();
  const phoneDigits = phoneQueryDigits(q.trim());
  const orders = needle
    ? allOrders.filter(
        (order) =>
          order.orderNumber.toLowerCase().includes(needle) ||
          order.customerName.toLowerCase().includes(needle) ||
          order.city.toLowerCase().includes(needle) ||
          order.phone.toLowerCase().includes(needle) ||
          (phoneDigits !== "" &&
            normalizePhone(order.phone).includes(phoneDigits)),
      )
    : allOrders;

  return (
    <>
      <h1 className="text-2xl font-extrabold sm:text-3xl">Orders</h1>
      <p className="mt-1 text-muted">
        {orders.length} {orders.length === 1 ? "order" : "orders"}
        {status ? ` with status “${status}”` : ""} · all cash on delivery
      </p>

      <form method="get" className="mt-6 flex flex-col items-stretch gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-end" aria-label="Filter orders">
        <div className="w-full sm:w-auto">
          <label className="label !mt-0" htmlFor="q">Search</label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Search order number or phone number"
            className="input sm:!w-72"
          />
        </div>
        <div className="w-full sm:w-auto">
          <label className="label !mt-0" htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={status} className="input sm:!w-48">
            {STATUSES.map((s) => (
              <option key={s || "all"} value={s}>
                {s ? s[0].toUpperCase() + s.slice(1) : "All statuses"}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-sm w-full sm:w-auto">Apply</button>
        {status || q ? (
          <Link href="/madminh/orders" className="pb-2.5 text-sm font-semibold text-accent hover:underline">
            Clear
          </Link>
        ) : null}
      </form>

      {orders.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-line bg-card p-8 sm:mt-8 sm:rounded-3xl sm:p-14 text-center">
          <p className="font-display text-xl font-bold">No orders found</p>
          <p className="mt-1 text-muted">
            {status || q
              ? "Try a different search or status."
              : "Place a test order from the storefront to see it here."}
          </p>
        </div>
      ) : (
        <div className="mt-7 overflow-x-auto rounded-2xl sm:mt-8 sm:rounded-3xl border border-line bg-card">
          <table className="w-full min-w-[1000px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="px-4 sm:px-6 py-4">Order</th>
                <th className="px-4 sm:px-6 py-4">Customer</th>
                <th className="hidden px-4 sm:table-cell sm:px-6 py-4">Phone</th>
                <th className="px-4 sm:px-6 py-4">Items</th>
                <th className="px-4 sm:px-6 py-4">Payment</th>
                <th className="px-4 sm:px-6 py-4">Total</th>
                <th className="px-4 sm:px-6 py-4">Status</th>
                <th className="px-4 sm:px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line last:border-0">
                  <td className="px-4 sm:px-6 py-4">
                    <Link href={`/madminh/orders/${order.id}`} className="font-bold text-accent hover:underline">
                      #{order.orderNumber}
                    </Link>
                    <span className="block text-xs text-muted">
                      {order.createdAt.toLocaleString("en-PK")}
                    </span>
                    {/* Phone under the order number on mobile, where the
                        Phone column is hidden. */}
                    <a
                      href={`tel:${order.phone}`}
                      className="block text-xs font-semibold text-accent hover:underline sm:hidden"
                    >
                      {order.phone}
                    </a>
                    <Link
                      href={`/madminh/orders/${order.id}`}
                      className="btn btn-ghost btn-sm mt-2 sm:!hidden"
                      aria-label={`Edit order ${order.orderNumber}`}
                    >
                      <Pencil size={15} aria-hidden /> Edit
                    </Link>
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <span className="font-semibold">{order.customerName}</span>
                    <span className="block text-xs text-muted">{order.city}</span>
                  </td>
                  <td className="hidden px-4 sm:table-cell sm:px-6 py-4">
                    <a
                      href={`tel:${order.phone}`}
                      className="font-semibold text-accent hover:underline"
                    >
                      {order.phone}
                    </a>
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    {order.items
                      .map((i) => `${i.quantity}× ${i.productName} (${i.size})`)
                      .join(", ")}
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <span className="rounded-full bg-sel px-2.5 py-1 text-xs font-bold text-accent">
                      COD
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 font-semibold">{pkr(order.total)}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <span className="rounded-full bg-sel px-2.5 py-1 text-xs font-bold capitalize text-accent">
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right">
                    <Link
                      href={`/madminh/orders/${order.id}`}
                      className="btn btn-ghost btn-sm"
                      aria-label={`Edit order ${order.orderNumber}`}
                    >
                      <Pencil size={15} aria-hidden /> Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
