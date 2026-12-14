import Image from "next/image";
import Link from "next/link";
import { pkr } from "@/lib/format";
import { Tilt } from "@/components/store/tilt";
import { WishlistButton } from "@/components/store/wishlist-button";

export type CardVariant = {
  id: string;
  size: string;
  color: string;
  stock: number;
  priceOverride: number | null;
};

export type CardProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  deliveryCharge?: number;
  imageUrl: string;
  images?: string[];
  bgColor: string;
  badge: string | null;
  variants: CardVariant[];
};

/**
 * Simple card (MOON's request): picture, category, name and price only.
 * All other details live on the product page.
 */
export function ProductCard({ product }: { product: CardProduct }) {
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const price = Math.min(
    product.price,
    ...product.variants.map((v) => v.priceOverride ?? product.price),
  );

  return (
    <Tilt className="pc relative h-full rounded-2xl border border-line bg-card p-2.5 sm:rounded-3xl sm:p-4">
      <WishlistButton
        className="absolute left-4 top-4 z-20 sm:left-6 sm:top-6"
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
      <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`} className="block">
        <div
          className="pimg relative overflow-hidden rounded-xl sm:rounded-[18px]"
          style={{ background: product.bgColor }}
        >
          {totalStock <= 0 ? (
            <span className="absolute right-2 top-2 z-10 rounded-full bg-accent2 px-2 py-0.5 text-[9px] font-bold tracking-widest text-white sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
              SOLD OUT
            </span>
          ) : null}
          <Image
            src={product.imageUrl}
            alt={`${product.name} hoodie`}
            width={640}
            height={640}
            className="aspect-square w-full object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
          />
        </div>

        <div className="plift px-0.5 pb-1">
          <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted sm:mt-4 sm:text-xs">
            {product.category}
          </p>
          <h3 className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug sm:mt-1 sm:text-[17px]">
            {product.name}
          </h3>
          <p className="mt-1 sm:mt-1.5">
            <span className="font-display text-[15px] font-bold sm:text-lg">{pkr(price)}</span>
            {product.compareAtPrice && product.compareAtPrice > price ? (
              <span className="ml-1.5 text-xs text-muted line-through sm:ml-2 sm:text-sm">
                {pkr(product.compareAtPrice)}
              </span>
            ) : null}
          </p>
        </div>
      </Link>
    </Tilt>
  );
}
