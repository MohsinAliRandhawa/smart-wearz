"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, Moon, PackageSearch, Search, ShoppingBag, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pkr, deliveryFeeFor, FREE_DELIVERY_THRESHOLD } from "@/lib/format";
import { useCart } from "@/components/store/cart-context";
import { useWishlist } from "@/components/store/wishlist-context";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "Why Smart Wearz" },
  { href: "/size-guide", label: "Size Guide" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const { count, items, subtotal, drawerOpen, setDrawerOpen, setQuantity, removeItem } =
    useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuClosing, setMenuClosing] = useState(false);
  const closeMenu = () => {
    setMenuClosing(true);
    window.setTimeout(() => { setMenuOpen(false); setMenuClosing(false); }, 110);
  };
  const [searchOpen, setSearchOpen] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("sw-theme", next ? "dark" : "light"); } catch { /* ignore */ }
  }
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { count: wishlistCount } = useWishlist();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  // Menu closes as soon as the page scrolls (outside clicks close it via
  // the backdrop below).
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => closeMenu();
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("touchmove", close, { passive: true });
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("touchmove", close);
    };
  }, [menuOpen]);

  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setSearchOpen(false);
    setMenuOpen(false);
  }
  const fee = deliveryFeeFor(subtotal, items.map((i) => i.deliveryCharge ?? 250));
  const awayFromFree = FREE_DELIVERY_THRESHOLD - subtotal;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1180px] items-center gap-2.5 px-4 py-2.5 sm:gap-5 sm:px-5 sm:py-3.5">
          <Link href="/" className="font-display shrink-0 whitespace-nowrap text-base font-extrabold sm:text-[22px]">
            <span className="inline-flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-dark.png" alt="" className="logo-dark-img h-7 w-auto sm:h-9" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-light.png" alt="" className="logo-light-img h-7 w-auto sm:h-9" />
              Smart Wearz
            </span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`font-medium transition hover:text-accent ${
                  pathname === item.href ? "text-accent" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/order-lookup"
              className="inline-flex items-center gap-1.5 font-medium transition hover:text-accent"
            >
              <PackageSearch size={17} aria-hidden /> Track order
            </Link>
          </nav>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-sel hover:text-accent"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to day mode" : "Switch to dark mode"}
            >
              {dark ? <Sun size={19} aria-hidden /> : <Moon size={19} aria-hidden />}
            </button>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-sel hover:text-accent"
              onClick={() => setSearchOpen((v) => !v)}
              aria-expanded={searchOpen}
              aria-label="Search hoodies"
            >
              {searchOpen ? (
                <X size={19} className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" aria-hidden />
              ) : (
                <Search size={19} className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" aria-hidden />
              )}
            </button>
            <Link
              href="/wishlist"
              className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-sel hover:text-accent"
              aria-label={`Wishlist, ${wishlistCount} items`}
            >
              <Heart size={19} className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" aria-hidden />
              {wishlistCount > 0 ? (
                <b className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent2 px-1 text-[11px] text-white">
                  {wishlistCount}
                </b>
              ) : null}
            </Link>
            <button
              type="button"
              className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-sel hover:text-accent"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Open cart, ${count} items`}
            >
              <ShoppingBag size={19} className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" aria-hidden />
              {count > 0 ? (
                <b className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent2 px-1 text-[11px] text-white">
                  {count}
                </b>
              ) : null}
            </button>
          </div>
          {/* No .btn class here: its unlayered display:inline-flex in
              globals.css beats Tailwind's layered md:hidden, which made the
              hamburger show on laptop too. Plain utilities only. */}
          <button
            type="button"
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-card transition hover:text-accent md:hidden"
            onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={18} aria-hidden /> : <Menu size={19} aria-hidden />}
          </button>
        </div>
        {searchOpen ? (
          <form
            className="border-t border-line px-4 py-3 sm:px-5"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = searchQuery.trim();
              setSearchOpen(false);
              router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
            }}
          >
            <div className="relative mx-auto max-w-[720px]">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hoodies…"
                aria-label="Search hoodies"
                className="input !rounded-full !py-3 !pl-11 !pr-24"
              />
              {/* No .btn/.btn-ac classes here: .btn-ac sets position:relative
                  in unlayered globals.css, which beats Tailwind's layered
                  absolute and dropped this button below the input. Plain
                  utilities keep it at the right end of the search line. */}
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 min-h-10 -translate-y-1/2 cursor-pointer rounded-full bg-gradient-to-br from-[#5b5bf0] to-[#8b5bf0] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 sm:px-5"
              >
                Search
              </button>
            </div>
          </form>
        ) : null}
        {menuOpen ? (
          <>
            {/* Backdrop below the sticky header (z-30): tapping anywhere
                outside the menu closes it without moving page content. */}
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-x-0 top-full z-20 h-[100dvh] w-full cursor-default bg-transparent md:hidden"
              onClick={closeMenu}
            />
            {/* Overlay menu: absolute under the header so it pops up OVER
                the page content instead of pushing it down. */}
            <nav
              className={`${menuClosing ? "menu-out" : "menu-pop"} absolute right-3 top-[calc(100%+8px)] z-30 w-56 rounded-3xl border border-white/60 bg-white/92 px-4 py-2 shadow-2xl shadow-ink/20 backdrop-blur-3xl backdrop-saturate-200 md:hidden`}
              aria-label="Mobile"
            >
              {[
                ...NAV,
                { href: "/wishlist", label: "Wishlist" },
                { href: "/order-lookup", label: "Track order" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="block border-b border-ink/5 py-3 text-[15px] font-medium last:border-0"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </>
        ) : null}
      </header>

      {drawerOpen ? (
        <div
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside className="drawer absolute bottom-0 right-0 top-0 flex w-[min(440px,100vw)] flex-col bg-bg p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold sm:text-2xl">Your Cart</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close cart"
              >
                <X size={17} aria-hidden />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
                <ShoppingBag size={44} className="h-9 w-9 text-muted sm:h-11 sm:w-11" aria-hidden />
                <p className="text-muted">Your cart is empty.</p>
                <Link href="/shop" className="btn btn-ac" onClick={() => setDrawerOpen(false)}>
                  Shop hoodies
                </Link>
              </div>
            ) : (
              <>
                <div className="mt-4 rounded-2xl border border-line bg-card p-3.5 text-sm">
                  {awayFromFree > 0 ? (
                    <p>
                      Add <b>{pkr(awayFromFree)}</b> more for free delivery.
                    </p>
                  ) : (
                    <p className="font-semibold text-accent">You unlocked free delivery.</p>
                  )}
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent to-accent2 transition-all"
                      style={{
                        width: `${Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {items.map((item) => (
                    <div
                      key={item.variantId}
                      className="flex items-center gap-3 border-b border-line py-4"
                    >
                      <Image
                        src={item.imageUrl}
                        alt=""
                        width={112}
                        height={112}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover sm:h-14 sm:w-14"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${item.productSlug}`}
                          className="line-clamp-2 text-[15px] font-semibold hover:text-accent sm:text-base"
                          onClick={() => setDrawerOpen(false)}
                        >
                          {item.name}
                        </Link>
                        <p className="text-[13px] text-muted">
                          {item.color} · Size {item.size} · {pkr(item.price)}
                        </p>
                        <button
                          type="button"
                          className="mt-1 text-[13px] font-medium text-accent2 hover:underline"
                          onClick={() => removeItem(item.variantId)}
                        >
                          Remove
                        </button>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          className="grid h-9 w-9 place-items-center rounded-full border border-line bg-card text-base"
                          onClick={() => setQuantity(item.variantId, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          −
                        </button>
                        <span className="min-w-5 text-center font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          className="grid h-9 w-9 place-items-center rounded-full border border-line bg-card text-base disabled:opacity-40"
                          disabled={item.quantity >= item.stock}
                          onClick={() => setQuantity(item.variantId, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <dl className="space-y-1.5 border-t border-line pt-4 text-[15px]">
                  <div className="flex justify-between">
                    <dt className="text-muted">Subtotal</dt>
                    <dd className="font-semibold">{pkr(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">Delivery</dt>
                    <dd className="font-semibold">{fee === 0 ? "Free delivery" : pkr(fee)}</dd>
                  </div>
                  <div className="font-display flex justify-between pt-1 text-lg font-bold">
                    <dt>Total</dt>
                    <dd>{pkr(subtotal + fee)}</dd>
                  </div>
                </dl>
                <Link
                  href="/checkout"
                  className="btn btn-ac mt-4 w-full"
                  onClick={() => setDrawerOpen(false)}
                >
                  Checkout — Cash on Delivery
                </Link>
                <Link
                  href="/cart"
                  className="btn btn-ghost mt-2.5 w-full"
                  onClick={() => setDrawerOpen(false)}
                >
                  View full cart
                </Link>
              </>
            )}
          </aside>
        </div>
      ) : null}
    </>
  );
}
