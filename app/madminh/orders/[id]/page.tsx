import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { repo } from "@/lib/repo";
import { pkr } from "@/lib/format";
import { requireAdmin } from "@/lib/auth";
import { retryOrderNotification } from "@/lib/actions";
import { merchantWhatsAppLink } from "@/lib/notify";
import OrderStatusForm from "@/components/admin/order-status-form";
import OrderStatusBadge from "@/components/admin/order-status-badge";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const order = await repo.getOrderById(id);
  if (!order) notFound();

  const whatsappNumber = order.phone.replace(/\D/g, "").replace(/^0/, "92");
  const whatsappText = encodeURIComponent(
    `Assalamualaikum ${order.customerName}, this is Smart Wearz confirming your order #${order.orderNumber} (${pkr(order.total)}, cash on delivery). Is the delivery address correct?`,
  );

  return (
    <>
      <Link href="/madminh/orders" className="text-sm font-semibold text-accent hover:underline">
        ← All orders
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="break-words text-[22px] font-extrabold sm:text-3xl">Order #{order.orderNumber}</h1>
          <p className="mt-1 text-muted">
            Placed {order.createdAt.toLocaleString("en-PK")} · Cash on delivery
          </p>
        </div>
        <OrderStatusBadge orderId={order.id} initialStatus={order.status} />
      </div>

      <div className="mt-6 grid items-start gap-4 sm:mt-8 sm:gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-7">
          <h2 className="text-lg font-bold">Items</h2>
          <ul className="mt-4 space-y-4">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <span>
                  <span className="font-semibold">
                    {item.quantity} × {item.productName}
                  </span>
                  <span className="block text-sm text-muted">
                    {item.color} · Size {item.size} · {pkr(item.unitPrice)} each
                  </span>
                </span>
                <span className="font-semibold">{pkr(item.unitPrice * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-line pt-5">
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
        </section>

        <div className="space-y-4 sm:space-y-6">
          <section className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-7">
            <h2 className="text-lg font-bold">Customer</h2>
            <dl className="mt-4 space-y-3 text-[15px]">
              <div>
                <dt className="text-sm text-muted">Name</dt>
                <dd className="font-semibold">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Phone</dt>
                <dd className="font-semibold">{order.phone}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Address</dt>
                <dd className="break-words font-semibold">
                  {order.address}, {order.city}
                </dd>
              </div>
              {order.notes ? (
                <div>
                  <dt className="text-sm text-muted">Notes</dt>
                  <dd>{order.notes}</dd>
                </div>
              ) : null}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a href={`tel:${order.phone}`} className="btn btn-ghost btn-sm">
                <Phone size={16} className="h-[15px] w-[15px] sm:h-4 sm:w-4" aria-hidden /> Call
              </a>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm !bg-emerald-600 text-white"
              >
                <MessageCircle size={16} className="h-[15px] w-[15px] sm:h-4 sm:w-4" aria-hidden /> WhatsApp confirm
              </a>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-7">
            <h2 className="text-lg font-bold">WhatsApp notification</h2>
            <p className="mt-2 text-[15px]">
              Status:{" "}
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  order.notificationStatus === "sent"
                    ? "bg-emerald-100 text-emerald-900"
                    : order.notificationStatus === "failed"
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-900"
                }`}
              >
                {order.notificationStatus === "sent"
                  ? "Sent to merchant"
                  : order.notificationStatus === "failed"
                    ? "Failed"
                    : "Pending setup"}
              </span>
            </p>
            {order.notifiedAt ? (
              <p className="mt-2 text-sm text-muted">
                Sent {order.notifiedAt.toLocaleString("en-PK")}
              </p>
            ) : null}
            {order.notificationStatus === "pending_setup" ? (
              <p className="mt-2 text-sm text-muted">
                Automatic WhatsApp notification is not configured yet (Meta Cloud API
                env vars). Until then, send this order summary manually:
              </p>
            ) : null}
            {order.notificationError ? (
              <p className="mt-2 break-words text-sm text-red-700">{order.notificationError}</p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={merchantWhatsAppLink(order)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm !bg-[#25d366] text-white"
              >
                <MessageCircle size={16} className="h-[15px] w-[15px] sm:h-4 sm:w-4" aria-hidden /> WhatsApp par bhejein (manual)
              </a>
              <form action={retryOrderNotification.bind(null, order.id)}>
                <button type="submit" className="btn btn-ghost btn-sm">
                  Retry automatic
                </button>
              </form>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-7">
            <h2 className="text-lg font-bold">Update status</h2>
            <OrderStatusForm orderId={order.id} currentStatus={order.status} />
          </section>
        </div>
      </div>
    </>
  );
}
