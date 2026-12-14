"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { pkr, deliveryFeeFor, FREE_DELIVERY_THRESHOLD } from "@/lib/format";
import { useCart } from "@/components/store/cart-context";

export default function CartPage() {
  const { items, subtotal, setQuantity, removeItem } = useCart();
  const fee = deliveryFeeFor(subtotal, items.map((i) => i.deliveryCharge ?? 250));

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 sm:px-5 sm:py-14">
      <h1 className="text-[28px] sm:text-[clamp(32px,4.5vw,48px)] font-extrabold">Your Cart</h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-card p-8 sm:mt-10 sm:rounded-3xl sm:p-14 text-center">
          <ShoppingBag size={44} className="mx-auto h-9 w-9 text-muted sm:h-11 sm:w-11" aria-hidden />
          <p className="mt-4 font-display text-xl font-bold">Your cart is empty</p>
          <p className="mt-1 text-muted">Add a hoodie and it will show up here.</p>
          <Link href="/shop" className="btn btn-ac mt-6">Shop hoodies</Link>
        </div>
      ) : (
        <div className="mt-7 grid items-start gap-5 sm:mt-10 sm:gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-2xl border border-line bg-card px-4 sm:rounded-3xl sm:px-6">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex flex-wrap items-center gap-3 border-b border-line py-4 sm:gap-4 sm:py-5 last:border-0"
              >
                <Image
                  src={item.imageUrl}
                  alt=""
                  width={160}
                  height={160}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20 sm:rounded-2xl"
                />
                <div className="min-w-0 flex-1 basis-32">
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="font-display text-[15px] font-bold hover:text-accent sm:text-base"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-sm text-muted">
                    {item.color} · Size {item.size}
                  </p>
                  <p className="mt-1 font-semibold">{pkr(item.price)}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    className="grid h-10 w-10 place-items-center rounded-full border border-line bg-bg text-base font-bold sm:h-9 sm:w-9"
                    onClick={() => setQuantity(item.variantId, item.quantity - 1)}
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    −
                  </button>
                  <span className="min-w-6 text-center font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    className="grid h-10 w-10 place-items-center rounded-full border border-line bg-bg text-base font-bold disabled:opacity-40 sm:h-9 sm:w-9"
                    disabled={item.quantity >= item.stock}
                    onClick={() => setQuantity(item.variantId, item.quantity + 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    +
                  </button>
                </div>
                <p className="min-w-0 text-right font-display text-[15px] font-bold sm:min-w-24 sm:text-base">
                  {pkr(item.price * item.quantity)}
                </p>
                <button
                  type="button"
                  className="-m-1 p-2.5 text-muted transition hover:text-accent2"
                  onClick={() => removeItem(item.variantId)}
                  aria-label={`Remove ${item.name} from cart`}
                >
                  <Trash2 size={19} className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" aria-hidden />
                </button>
              </div>
            ))}
          </div>

          <aside className="rounded-2xl border border-line bg-card p-5 sm:rounded-3xl sm:p-7">
            <h2 className="text-xl font-bold">Order summary</h2>
            <dl className="mt-5 space-y-2.5">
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
                  Free delivery on orders over {pkr(FREE_DELIVERY_THRESHOLD)}.
                </p>
              ) : null}
              <div className="font-display flex justify-between border-t border-line pt-3 text-lg font-bold">
                <dt>Total</dt>
                <dd>{pkr(subtotal + fee)}</dd>
              </div>
            </dl>
            <Link href="/checkout" className="btn btn-ac mt-6 w-full">
              Checkout — Cash on Delivery
            </Link>
            <Link href="/shop" className="btn btn-ghost mt-2.5 w-full">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}
