import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { repo } from "@/lib/repo";
import { pkr } from "@/lib/format";

export const metadata: Metadata = { title: "Track Your Order" };
export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  pending: "Order received — awaiting confirmation",
  confirmed: "Confirmed — being prepared",
  shipped: "Shipped — on its way to you",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
const STATUS_STEPS = ["pending", "confirmed", "shipped", "delivered"];

export default async function OrderLookupPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; phone?: string }>;
}) {
  const { order: orderNumber, phone } = await searchParams;
  const searched = Boolean(orderNumber && phone);
  const found = searched
    ? await repo.getOrderByNumber(orderNumber!.trim().toUpperCase())
    : null;
  const order = found && found.phone === phone!.trim() ? found : null;
  const stepIndex = order ? STATUS_STEPS.indexOf(order.status) : -1;

  return (
    <section className="mx-auto max-w-2xl px-4 py-10 sm:px-5 sm:py-16">
      <div className="text-center">
        <PackageSearch size={48} className="mx-auto h-10 w-10 text-accent sm:h-12 sm:w-12" aria-hidden />
        <h1 className="mt-3 text-[28px] font-extrabold sm:mt-4 sm:text-4xl">Track your order</h1>
        <p className="mt-2 text-muted">
          Enter your order number and the phone number you ordered with.
        </p>
      </div>

      <form method="get" className="mt-7 rounded-2xl border border-line bg-card p-4 sm:mt-9 sm:rounded-3xl sm:p-7">
        <label className="label !mt-0" htmlFor="order">Order number</label>
        <input
          id="order"
          name="order"
          required
          defaultValue={orderNumber ?? ""}
          placeholder="e.g. SW-1A2B3C4D"
          className="input uppercase"
        />
        <label className="label" htmlFor="phone">Phone number</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          defaultValue={phone ?? ""}
          placeholder="03xx xxxxxxx"
          className="input"
        />
        <button type="submit" className="btn btn-ac mt-6 w-full">Find my order</button>
      </form>

      {searched && !order ? (
        <p className="mt-5 rounded-2xl bg-red-50 p-4 text-[15px] sm:mt-6 sm:rounded-3xl sm:p-5 text-center font-medium text-red-800" role="alert">
          We could not find an order with that number and phone. Please check both and try again.
        </p>
      ) : null}

      {order ? (
        <div className="mt-5 rounded-2xl border border-line bg-card p-4 sm:mt-6 sm:rounded-3xl sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold sm:text-xl">#{order.orderNumber}</h2>
            <span className="rounded-full bg-sel px-3 py-1 text-[13px] font-bold text-accent">
              {STATUS_LABEL[order.status] ?? order.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            Placed {order.createdAt.toLocaleString("en-PK")} · {order.customerName} · {order.city}
          </p>

          {order.status !== "cancelled" ? (
            <ol className="mt-6 grid grid-cols-4 gap-1.5 sm:mt-7 sm:gap-2" aria-label="Order progress">
              {STATUS_STEPS.map((step, i) => (
                <li key={step} className="text-center">
                  <div
                    className={`mx-auto h-2.5 rounded-full ${i <= stepIndex ? "bg-accent" : "bg-line"}`}
                  />
                  <span
                    className={`mt-2 block text-[11px] font-semibold capitalize sm:text-xs ${
                      i <= stepIndex ? "text-accent" : "text-muted"
                    }`}
                  >
                    {step === "pending" ? "Received" : step}
                  </span>
                </li>
              ))}
            </ol>
          ) : null}

          <ul className="mt-6 space-y-3 border-t border-line pt-4 text-[15px] sm:mt-7 sm:pt-5 sm:text-base">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <span>
                  {item.quantity} × {item.productName}
                  <span className="block text-sm text-muted">
                    {item.color} · Size {item.size}
                  </span>
                </span>
                <span className="font-semibold">{pkr(item.unitPrice * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-line pt-4">
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="font-semibold">
                {order.deliveryFee === 0 ? "Free" : pkr(order.deliveryFee)}
              </dd>
            </div>
            <div className="font-display flex justify-between text-lg font-bold">
              <dt>{order.status === "delivered" ? "Total paid" : "Total on delivery"}</dt>
              <dd>{pkr(order.total)}</dd>
            </div>
          </dl>
        </div>
      ) : null}
    </section>
  );
}
