import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { repo } from "@/lib/repo";
import { pkr } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ phone?: string }>;
}) {
  const { orderNumber } = await params;
  const { phone } = await searchParams;
  const order = await repo.getOrderByNumber(orderNumber);
  // Phone acts as the guest's proof; never show an order without it.
  if (!order || !phone || order.phone !== phone) notFound();

  return (
    <section className="mx-auto max-w-2xl px-4 py-10 sm:px-5 sm:py-16 text-center">
      <CheckCircle2 size={64} className="mx-auto h-12 w-12 text-emerald-600 sm:h-16 sm:w-16" aria-hidden />
      <h1 className="mt-4 text-[30px] font-extrabold sm:mt-5 sm:text-4xl">Order placed!</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-lg">
        Thank you, {order.customerName}. Your order{" "}
        <b className="text-ink">#{order.orderNumber}</b> is confirmed.
      </p>
      <p className="mt-2 text-muted">
        We will call or WhatsApp <b className="text-ink">{order.phone}</b> to confirm,
        then dispatch within 48 hours. Please keep{" "}
        <b className="text-ink">{pkr(order.total)}</b> ready for cash on delivery.
      </p>

      <div className="mt-7 rounded-2xl border border-line bg-card p-4 sm:mt-9 sm:rounded-3xl sm:p-7 text-left">
        <h2 className="text-lg font-bold">Order summary</h2>
        <ul className="mt-4 space-y-3 text-[15px] sm:text-base">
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
            <dt className="text-muted">Subtotal</dt>
            <dd className="font-semibold">{pkr(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd className="font-semibold">
              {order.deliveryFee === 0 ? "Free" : pkr(order.deliveryFee)}
            </dd>
          </div>
          <div className="font-display flex justify-between border-t border-line pt-3 text-lg font-bold">
            <dt>Total on delivery</dt>
            <dd>{pkr(order.total)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-muted">
          Deliver to: {order.address}, {order.city}
        </p>
      </div>

      <div className="mt-7 flex flex-col justify-center gap-2.5 min-[420px]:flex-row min-[420px]:flex-wrap sm:mt-8 sm:gap-3">
        <Link href="/shop" className="btn btn-ac">Continue shopping</Link>
        <Link
          href={`/order-lookup?order=${order.orderNumber}&phone=${encodeURIComponent(order.phone)}`}
          className="btn btn-ghost"
        >
          Track this order
        </Link>
      </div>
    </section>
  );
}
