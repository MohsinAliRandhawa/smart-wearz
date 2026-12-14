"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Banknote, Check, RotateCcw, ShoppingBag, Truck } from "lucide-react";
import { pkr, SIZES } from "@/lib/format";
import { useCart } from "@/components/store/cart-context";
import { WishlistButton } from "@/components/store/wishlist-button";
import type { CardProduct } from "@/components/store/product-card";

export function ProductPicker({ product }: { product: CardProduct & { details: string } }) {
  const { addItem, setDrawerOpen } = useCart();
  const colors = useMemo(
    () => [...new Set(product.variants.map((v) => v.color))],
    [product.variants],
  );
  const [color, setColor] = useState(colors[0] ?? "");
  const [size, setSize] = useState<string>(() => {
    const firstColor = colors[0] ?? "";
    const available = SIZES.find((sz) =>
      product.variants.some((v) => v.color === firstColor && v.size === sz && v.stock > 0),
    );
    return available ?? product.variants.find((v) => v.stock > 0)?.size ?? "M";
  });
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const gallery = product.images?.length ? product.images : [product.imageUrl];
  const [activeImage, setActiveImage] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<number | undefined>(undefined);
  const loopGallery = gallery.length > 1 ? [gallery[gallery.length - 1], ...gallery, gallery[0]] : gallery;
  useEffect(() => {
    const el = galleryRef.current;
    if (el && gallery.length > 1) el.scrollLeft = el.clientWidth;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const variant =
    product.variants.find((v) => v.color === color && v.size === size) ??
    product.variants.find((v) => v.size === size);
  const price = variant?.priceOverride ?? product.price;
  const soldOut = !variant || variant.stock <= 0;

  function handleAdd(openDrawer: boolean) {
    if (!variant || soldOut) return;
    addItem(
      {
        variantId: variant.id,
        productSlug: product.slug,
        name: product.name,
        size: variant.size,
        color: variant.color,
        price,
        deliveryCharge: product.deliveryCharge ?? 250,
        imageUrl: product.imageUrl,
        stock: variant.stock,
      },
      quantity,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
    if (openDrawer) setDrawerOpen(true);
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
      <div className="pc relative overflow-hidden rounded-[20px] sm:rounded-[28px] border border-line">
        <div
          ref={galleryRef}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ background: product.bgColor }}
          onScroll={(e) => {
            const el = e.currentTarget;
            const w = Math.max(el.clientWidth, 1);
            const raw = Math.round(el.scrollLeft / w);
            if (gallery.length > 1 && raw >= 1 && raw <= gallery.length) {
              const i = raw - 1;
              if (i !== activeImage) setActiveImage(i);
            }
            window.clearTimeout(settleTimer.current);
            settleTimer.current = window.setTimeout(() => {
              const width = Math.max(el.clientWidth, 1);
              const index = Math.round(el.scrollLeft / width);
              if (gallery.length <= 1) return;
              if (index === 0) {
                el.style.scrollBehavior = "auto";
                el.scrollLeft = gallery.length * width;
                el.style.scrollBehavior = "";
                setActiveImage(gallery.length - 1);
              } else if (index === gallery.length + 1) {
                el.style.scrollBehavior = "auto";
                el.scrollLeft = width;
                el.style.scrollBehavior = "";
                setActiveImage(0);
              }
            }, 140);
          }}
        >
          {loopGallery.map((url, i) => (
            <Image
              key={`${url}-${i}`}
              src={url}
              alt={`${product.name} hoodie in ${color}`}
              width={900}
              height={900}
              priority={i === 1}
              draggable={false}
              className="aspect-square w-full shrink-0 snap-center object-cover"
              sizes="(max-width: 1024px) 100vw, 560px"
              unoptimized={url.startsWith("http")}
            />
          ))}
        </div>
        {product.badge ? (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-ink px-2.5 py-1 text-[10px] sm:left-4 sm:top-4 sm:px-3 sm:text-[11px] font-bold tracking-widest text-bg">
            {product.badge}
          </span>
        ) : null}
        {gallery.length > 1 ? (
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {gallery.map((url, i) => (
              <button
                key={`${url}-dot-${i}`}
                type="button"
                aria-label={`Show picture ${i + 1}`}
                onClick={() => galleryRef.current?.scrollTo({ left: (i + 1) * galleryRef.current.clientWidth, behavior: "smooth" })}
                className={`h-2 rounded-full transition-all ${activeImage === i ? "w-5 bg-ink" : "w-2 bg-ink/35"}`}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          {product.category} · 300+ GSM fleece
        </p>
        <h1 className="mt-1.5 text-[26px] sm:mt-2 sm:text-[clamp(30px,4vw,44px)] font-extrabold leading-tight">
          {product.name}
        </h1>
        <div className="mt-3 flex flex-wrap items-baseline gap-3">
          <span className="font-display text-2xl font-extrabold sm:text-3xl">{pkr(price)}</span>
          {product.compareAtPrice && product.compareAtPrice > price ? (
            <>
              <span className="text-base text-muted line-through sm:text-lg">{pkr(product.compareAtPrice)}</span>
              <span className="rounded-full bg-sel px-2.5 py-1 text-xs font-bold text-accent">
                SAVE {pkr(product.compareAtPrice - price)}
              </span>
            </>
          ) : null}
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-muted sm:mt-4 sm:text-base">{product.description}</p>
        {product.details ? <p className="mt-2 text-[15px] leading-relaxed text-muted sm:text-base">{product.details}</p> : null}

        <div className="mt-5 sm:mt-7">
          <p className="text-sm font-semibold">
            Colour: <span className="font-normal text-muted">{color}</span>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-pressed={color === c}
                className={`min-h-10 rounded-full border px-3.5 py-2 text-[13px] font-medium sm:px-4 sm:text-sm transition ${
                  color === c
                    ? "border-ink bg-ink text-bg"
                    : "border-line bg-card hover:border-accent"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 sm:mt-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">
              Size: <span className="font-normal text-muted">{size}</span>
            </p>
            <Link href="/size-guide" className="text-sm font-semibold text-accent hover:underline">
              Size guide
            </Link>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SIZES.map((s) => {
              const v = product.variants.find((x) => x.color === color && x.size === s);
              const unavailable = !v || v.stock <= 0;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={unavailable}
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  title={unavailable ? `${s} is out of stock in ${color}` : `Size ${s}`}
                  className={`min-h-11 min-w-12 rounded-xl border px-3 py-2 text-sm font-semibold sm:min-w-14 sm:px-4 sm:py-2.5 sm:text-base transition ${
                    size === s
                      ? "border-ink bg-ink text-bg"
                      : "border-line bg-card hover:border-accent"
                  } disabled:cursor-not-allowed disabled:opacity-35 disabled:line-through`}
                >
                  {s}
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-sm" role="status">
            {soldOut ? (
              <span className="font-semibold text-accent2">
                Out of stock in {color} / {size} — try another size or colour.
              </span>
            ) : variant && variant.stock <= 5 ? (
              <span className="font-semibold text-accent2">
                Hurry — only {variant.stock} left in {color} / {size}.
              </span>
            ) : (
              <span className="font-medium text-emerald-700">In stock and ready to dispatch.</span>
            )}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 sm:mt-7 sm:gap-3">
          <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-line bg-card px-1 py-1">
            <button
              type="button"
              className="grid h-8 w-8 place-items-center rounded-full text-base font-bold hover:bg-sel"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="min-w-5 text-center text-sm font-bold" aria-label={`Quantity ${quantity}`}>
              {quantity}
            </span>
            <button
              type="button"
              className="grid h-8 w-8 place-items-center rounded-full text-base font-bold hover:bg-sel disabled:opacity-40"
              disabled={!variant || quantity >= variant.stock}
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <button
            type="button"
            className="btn btn-ac min-w-[132px] flex-1 whitespace-nowrap !px-4 text-sm sm:flex-none sm:!px-9 sm:text-base"
            disabled={soldOut}
            onClick={() => handleAdd(true)}
          >
            {added ? <Check size={18} className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden /> : <ShoppingBag size={18} className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />}
            {soldOut ? "Sold out" : added ? "Added to cart" : "Add to cart"}
          </button>
          <Link
            href="/checkout?buyNow=1"
            className={`btn btn-ghost min-w-[104px] flex-1 whitespace-nowrap !px-4 text-sm sm:flex-none sm:text-base ${soldOut ? "pointer-events-none opacity-50" : ""}`}
            aria-disabled={soldOut}
            onClick={(e) => {
              if (soldOut) {
                e.preventDefault();
                return;
              }
              if (!variant) return;
              sessionStorage.setItem(
                "smart-wearz-buy-now",
                JSON.stringify({
                  variantId: variant.id,
                  productSlug: product.slug,
                  name: product.name,
                  size: variant.size,
                  color: variant.color,
                  price,
                  deliveryCharge: product.deliveryCharge ?? 250,
                  imageUrl: product.imageUrl,
                  stock: variant.stock,
                  quantity,
                }),
              );
            }}
          >
            Buy now
          </Link>
          <WishlistButton
            variant="page"
            className="order-last basis-full sm:order-none sm:basis-auto"
            item={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              category: product.category,
              price,
              compareAtPrice: product.compareAtPrice,
              imageUrl: product.imageUrl,
              bgColor: product.bgColor,
            }}
          />
        </div>

        <ul className="mt-6 space-y-2.5 rounded-2xl border border-line bg-card p-4 text-sm sm:mt-8 sm:space-y-3 sm:rounded-3xl sm:p-6 sm:text-[15px]">
          <li className="flex gap-3">
            <Banknote className="h-[18px] w-[18px] shrink-0 text-accent sm:h-5 sm:w-5" size={20} aria-hidden />
            Cash on delivery — pay when your parcel arrives.
          </li>
          <li className="flex gap-3">
            <Truck className="h-[18px] w-[18px] shrink-0 text-accent sm:h-5 sm:w-5" size={20} aria-hidden />
            Dispatched in 48 hours, delivered in 3–5 working days. Free over Rs. 8,000.
          </li>
          <li className="flex gap-3">
            <RotateCcw className="h-[18px] w-[18px] shrink-0 text-accent sm:h-5 sm:w-5" size={20} aria-hidden />
            Wrong size? Exchange within 7 days, no questions asked.
          </li>
        </ul>
      </div>
    </div>
  );
}
