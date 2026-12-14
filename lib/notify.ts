import { repo } from "@/lib/repo";
import { pkr } from "@/lib/format";

/**
 * Merchant order notification via Meta WhatsApp Business Cloud API.
 *
 * The customer is never redirected to WhatsApp. When an order is placed,
 * the backend sends the merchant a template message with the order summary.
 * Template messages are required outside the 24-hour customer-service window.
 *
 * Required env (server-only, never commit real values):
 *   WHATSAPP_API_TOKEN        Meta permanent access token
 *   WHATSAPP_PHONE_NUMBER_ID  WhatsApp Business phone number ID
 *   WHATSAPP_MERCHANT_NUMBER  Merchant number, international format (923...)
 *   WHATSAPP_TEMPLATE_NAME    Approved template name (default: order_notification)
 *   WHATSAPP_TEMPLATE_LANG    Template language code (default: en)
 *
 * The approved template should accept 5 body parameters:
 *   {{1}} order number, {{2}} customer name + phone, {{3}} items summary,
 *   {{4}} total, {{5}} delivery address + city
 *
 * If the env vars are not set, the order is marked "pending_setup" and the
 * admin order page shows a manual wa.me link instead. Notification failure
 * never fails the customer's order.
 */

export function orderSummaryText(order: {
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  total: number;
  deliveryFee: number;
  notes: string | null;
  items: { productName: string; size: string; color: string; quantity: number; unitPrice: number }[];
}): string {
  const lines = order.items
    .map(
      (i) =>
        `• ${i.quantity} × ${i.productName} (${i.color}, Size ${i.size}) — ${pkr(i.unitPrice * i.quantity)}`,
    )
    .join("\n");
  return [
    `🛍️ New Smart Wearz order #${order.orderNumber}`,
    "",
    lines,
    "",
    `Delivery: ${order.deliveryFee === 0 ? "Free" : pkr(order.deliveryFee)}`,
    `Total (COD): ${pkr(order.total)}`,
    "",
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}, ${order.city}`,
    ...(order.notes ? [`Notes: ${order.notes}`] : []),
  ].join("\n");
}

export function merchantWhatsAppLink(order: Parameters<typeof orderSummaryText>[0]): string {
  const merchant = (process.env.WHATSAPP_MERCHANT_NUMBER || "").replace(/\D/g, "");
  return `https://wa.me/${merchant}?text=${encodeURIComponent(orderSummaryText(order))}`;
}

export async function sendOrderNotification(orderId: string): Promise<void> {
  const order = await repo.getOrderById(orderId);
  if (!order) return;

  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const merchant = (process.env.WHATSAPP_MERCHANT_NUMBER || "").replace(/\D/g, "");

  if (!token || !phoneNumberId || !merchant) {
    await repo.updateOrderNotification(orderId, {
      notificationStatus: "pending_setup",
      notificationError: null,
    });
    console.warn(
      `[notify] WhatsApp Cloud API not configured; order ${order.orderNumber} marked pending_setup.`,
    );
    return;
  }

  const itemsSummary = order.items
    .map((i) => `${i.quantity}x ${i.productName} (${i.color}, ${i.size})`)
    .join(", ");

  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: merchant,
          type: "template",
          template: {
            name: process.env.WHATSAPP_TEMPLATE_NAME || "order_notification",
            language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: order.orderNumber },
                  { type: "text", text: `${order.customerName} (${order.phone})` },
                  { type: "text", text: itemsSummary },
                  { type: "text", text: `${pkr(order.total)} COD` },
                  { type: "text", text: `${order.address}, ${order.city}` },
                ],
              },
            ],
          },
        }),
      },
    );

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`WhatsApp API ${response.status}: ${body.slice(0, 400)}`);
    }

    await repo.updateOrderNotification(orderId, {
      notificationStatus: "sent",
      notificationError: null,
      notifiedAt: new Date(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[notify] Failed to notify merchant for ${order.orderNumber}:`, message);
    await repo
      .updateOrderNotification(orderId, {
        notificationStatus: "failed",
        notificationError: message.slice(0, 500),
      })
      .catch(() => undefined);
  }
}
