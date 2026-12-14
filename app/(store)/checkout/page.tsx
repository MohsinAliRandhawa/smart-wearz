"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { Banknote, Lock, ShoppingBag } from "lucide-react";
import { pkr, deliveryFeeFor, FREE_DELIVERY_THRESHOLD } from "@/lib/format";
import { placeOrder, type ActionState } from "@/lib/actions";
import { useCart, type CartItem } from "@/components/store/cart-context";

export default function CheckoutPage() {
  const { items: cartItems, clear, setQuantity } = useCart();
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  const [buyNowChecked, setBuyNowChecked] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("buyNow") === "1") {
      try {
        const raw = sessionStorage.getItem("smart-wearz-buy-now");
        if (raw) setBuyNowItem(JSON.parse(raw) as CartItem);
      } catch { /* ignore */ }
    }
    setBuyNowChecked(true);
  }, []);
  const items = buyNowItem ? [buyNowItem] : cartItems;
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  function changeQuantity(item: CartItem, next: number) {
    const quantity = Math.max(1, Math.min(next, item.stock));
    if (buyNowItem) {
      const updated = { ...buyNowItem, quantity };
      setBuyNowItem(updated);
      sessionStorage.setItem("smart-wearz-buy-now", JSON.stringify(updated));
    } else {
      setQuantity(item.variantId, quantity);
    }
  }
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(placeOrder, {});
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `key-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );
  const handledOrder = useRef<string | null>(null);
  const fee = deliveryFeeFor(subtotal, items.map((i) => i.deliveryCharge ?? 250));

  useEffect(() => {
    if (state.orderNumber && handledOrder.current !== state.orderNumber) {
      handledOrder.current = state.orderNumber;
      if (buyNowItem) sessionStorage.removeItem("smart-wearz-buy-now");
      else clear();
      router.push(
        `/order-success/${state.orderNumber}?phone=${encodeURIComponent(state.phone ?? "")}`,
      );
    }
  }, [state, clear, router]);

  if (buyNowChecked && items.length === 0 && !state.orderNumber) {
    return (
      <section className="mx-auto max-w-xl px-4 py-14 sm:px-5 sm:py-20 text-center">
        <ShoppingBag size={44} className="mx-auto h-9 w-9 text-muted sm:h-11 sm:w-11" aria-hidden />
        <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Your cart is empty</h1>
        <p className="mt-2 text-[15px] text-muted sm:text-base">Add a hoodie first, then come back to checkout.</p>
        <Link href="/shop" className="btn btn-ac mt-6">Shop hoodies</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 sm:px-5 sm:py-14">
      <h1 className="text-[28px] sm:text-[clamp(32px,4.5vw,48px)] font-extrabold">Checkout</h1>
      <p className="mt-2 text-[15px] text-muted sm:text-base">
        Guest checkout — no account needed. Pay cash when your parcel arrives.
      </p>

      <form action={formAction} className="mt-7 grid items-start gap-5 sm:mt-10 sm:gap-8 lg:grid-cols-[1.5fr_1fr]">
        <input
          type="hidden"
          name="items"
          value={JSON.stringify(
            items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          )}
        />
        <input type="hidden" name="idempotencyKey" value={idempotencyKey} />

        <div className="order-2 rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-7 lg:order-1">
          <h2 className="text-lg font-bold sm:text-xl">Delivery details</h2>

          <label className="label" htmlFor="customerName">Full name</label>
          <input
            id="customerName"
            name="customerName"
            autoComplete="name"
            required
            className="input"
            placeholder="e.g. Muhammad Ali"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="phone">Phone (WhatsApp)</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                className="input"
                placeholder="03xx xxxxxxx"
              />
            </div>
            <div>
              <label className="label" htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                autoComplete="address-level2"
                required
                className="input"
                placeholder="e.g. Lahore"
              />
            </div>
          </div>

          <label className="label" htmlFor="address">Delivery address</label>
          <textarea
            id="address"
            name="address"
            autoComplete="street-address"
            required
            rows={3}
            className="input"
            placeholder="House, street, area — with a nearby landmark"
          />

          <label className="label" htmlFor="notes">Order notes (optional)</label>
          <input id="notes" name="notes" className="input" placeholder="Anything we should know?" />

          <h2 className="mt-7 text-lg font-bold sm:mt-8 sm:text-xl">Payment method</h2>
          <div className="mt-3 flex items-start gap-2.5 rounded-2xl border-2 border-accent bg-sel p-3.5 sm:gap-3 sm:p-4">
            <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-accent sm:h-[22px] sm:w-[22px]" size={22} aria-hidden />
            <div>
              <p className="font-bold">Cash on Delivery</p>
              <p className="text-sm text-muted">
                Open your parcel, check it, then pay the rider. We will call or WhatsApp
                you to confirm before dispatch.
              </p>
            </div>
          </div>

          {state.error ? (
            <p className="mt-5 rounded-2xl bg-red-50 p-4 font-medium text-red-800" role="alert">
              {state.error}
            </p>
          ) : null}

          <button type="submit" className="btn btn-ac mt-7 w-full" disabled={pending}>
            <Lock size={17} className="h-4 w-4 sm:h-[17px] sm:w-[17px]" aria-hidden />
            {pending ? "Placing your order…" : `Place order — ${pkr(subtotal + fee)}`}
          </button>
          <p className="mt-3 text-center text-[13px] text-muted">
            By placing this order you agree to pay on delivery.
          </p>
        </div>

        <aside className="order-1 rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-7 lg:order-2">
          <h2 className="text-lg font-bold sm:text-xl">Your order</h2>
          <ul className="mt-5 space-y-4">
            {items.map((item) => (
              <li key={item.variantId} className="flex items-center gap-3">
                <Image
                  src={item.imageUrl}
                  alt=""
                  width={112}
                  height={112}
                  className="h-12 w-12 shrink-0 rounded-xl object-cover sm:h-14 sm:w-14"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[15px] font-semibold sm:text-base">{item.name}</p>
                  <p className="text-[13px] text-muted">
                    {item.color} · Size {item.size}
                  </p>
                  <div className="mt-1.5 inline-flex items-center gap-0.5 rounded-full border border-line bg-bg px-1 py-0.5">
                    <button type="button" aria-label="Decrease quantity" className="grid h-7 w-7 place-items-center rounded-full font-bold hover:bg-sel" onClick={() => changeQuantity(item, item.quantity - 1)}>−</button>
                    <span className="min-w-5 text-center text-sm font-bold">{item.quantity}</span>
                    <button type="button" aria-label="Increase quantity" className="grid h-7 w-7 place-items-center rounded-full font-bold hover:bg-sel disabled:opacity-40" disabled={item.quantity >= item.stock} onClick={() => changeQuantity(item, item.quantity + 1)}>+</button>
                  </div>
                </div>
                <p className="font-semibold">{pkr(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2.5 border-t border-line pt-5">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-semibold">{pkr(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="font-semibold">{fee === 0 ? "Free delivery" : pkr(fee)}</dd>
            </div>
            {fee > 0 ? (
              <p className="text-sm text-muted">
                Add {pkr(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery.
              </p>
            ) : null}
            <div className="font-display flex justify-between gap-3 border-t border-line pt-3 text-base font-bold sm:text-lg">
              <dt>Total to pay on delivery</dt>
              <dd>{pkr(subtotal + fee)}</dd>
            </div>
          </dl>
          <Link href="/cart" className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">
            ← Edit cart
          </Link>
        </aside>
      </form>
    </section>
  );
}
