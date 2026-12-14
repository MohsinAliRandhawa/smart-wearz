"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { pkr } from "@/lib/format";
import { useWishlist } from "@/components/store/wishlist-context";
import { WishlistButton } from "@/components/store/wishlist-button";

export default function WishlistPage() {
  const { items, remove } = useWishlist();

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-8 sm:px-5 sm:py-14">
      <h1 className="bg-gradient-to-r from-ink from-40% to-accent bg-clip-text text-[28px] font-extrabold text-transparent sm:text-[clamp(32px,4.5vw,48px)]">
        Wishlist
      </h1>
      <p className="mt-2 text-sm text-muted sm:text-base">
        {items.length} {items.length === 1 ? "hoodie" : "hoodies"} saved · Cash on delivery
      </p>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-card p-8 text-center sm:mt-10 sm:rounded-3xl sm:p-14">
          <Heart size={44} className="mx-auto h-9 w-9 text-muted sm:h-11 sm:w-11" aria-hidden />
          <p className="mt-4 font-display text-xl font-bold">Your wishlist is empty</p>
          <p className="mt-2 text-muted">
            Tap the heart on any hoodie and it will wait for you here.
          </p>
          <Link href="/shop" className="btn btn-ac mt-6">
            Shop hoodies
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="relative h-full rounded-2xl border border-line bg-card p-2.5 sm:rounded-3xl sm:p-4"
            >
              <WishlistButton item={item} className="absolute left-4 top-4 z-20 sm:left-6 sm:top-6" />
              <button
                type="button"
                onClick={() => remove(item.id)}
                aria-label={`Remove ${item.name} from wishlist`}
                className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full border border-line bg-card/95 shadow-sm transition hover:border-accent2 hover:text-accent2 sm:right-6 sm:top-6 sm:h-10 sm:w-10"
              >
                <X size={16} aria-hidden />
              </button>
              <Link href={`/products/${item.slug}`} aria-label={`View ${item.name}`} className="block">
                <div
                  className="relative overflow-hidden rounded-xl sm:rounded-[18px]"
                  style={{ background: item.bgColor }}
                >
                  <Image
                    src={item.imageUrl}
                    alt={`${item.name} hoodie`}
                    width={640}
                    height={640}
                    className="aspect-square w-full object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
                  />
                </div>
                <div className="px-0.5 pb-1">
                  <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted sm:mt-4 sm:text-xs">
                    {item.category}
                  </p>
                  <h2 className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug sm:mt-1 sm:text-[17px]">
                    {item.name}
                  </h2>
                  <p className="mt-1 sm:mt-1.5">
                    <span className="font-display text-[15px] font-bold sm:text-lg">
                      {pkr(item.price)}
                    </span>
                    {item.compareAtPrice && item.compareAtPrice > item.price ? (
                      <span className="ml-1.5 text-xs text-muted line-through sm:ml-2 sm:text-sm">
                        {pkr(item.compareAtPrice)}
                      </span>
                    ) : null}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
