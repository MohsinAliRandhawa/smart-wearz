"use client";

import { Heart } from "lucide-react";
import { useWishlist, type WishlistItem } from "@/components/store/wishlist-context";

/**
 * Heart toggle for the wishlist. `card` renders a small round button meant
 * to sit on the product picture; `page` renders a labelled pill for the
 * product detail page.
 */
export function WishlistButton({
  item,
  variant = "card",
  className = "",
}: {
  item: WishlistItem;
  variant?: "card" | "page";
  className?: string;
}) {
  const { has, toggle } = useWishlist();
  const active = has(item.id);

  if (variant === "page") {
    return (
      <button
        type="button"
        onClick={() => toggle(item)}
        aria-pressed={active}
        aria-label={active ? `Remove ${item.name} from wishlist` : `Add ${item.name} to wishlist`}
        className={`btn btn-ghost ${className}`}
      >
        <Heart
          size={18}
          className={`h-4 w-4 sm:h-[18px] sm:w-[18px] ${active ? "fill-accent2 text-accent2" : ""}`}
          aria-hidden
        />
        {active ? "Wishlisted" : "Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
      aria-pressed={active}
      aria-label={active ? `Remove ${item.name} from wishlist` : `Add ${item.name} to wishlist`}
      className={`grid h-9 w-9 place-items-center rounded-full border border-line bg-card/95 shadow-sm transition hover:border-accent2 sm:h-10 sm:w-10 ${className}`}
    >
      <Heart
        size={17}
        className={`h-4 w-4 sm:h-[17px] sm:w-[17px] ${active ? "fill-accent2 text-accent2" : "text-ink"}`}
        aria-hidden
      />
    </button>
  );
}
