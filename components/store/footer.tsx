import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid grid-cols-2 max-w-[1180px] gap-x-5 gap-y-8 px-4 py-10 sm:gap-10 sm:px-5 sm:py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <p className="font-display text-lg sm:text-[22px] font-extrabold">
            <span className="inline-flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-dark.png" alt="" className="logo-dark-img h-8 w-auto sm:h-9" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-light.png" alt="" className="logo-light-img h-8 w-auto sm:h-9" />
              Smart Wearz
            </span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            Heavyweight 300+ GSM fleece hoodies, cut for comfort and made to last.
            Soft inside, sharp outside.
          </p>
        </div>
        <nav aria-label="Shop">
          <h3 className="font-bold">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link className="hover:text-accent" href="/shop">All hoodies</Link></li>
            <li><Link className="hover:text-accent" href="/shop?category=Pullover">Pullover</Link></li>
            <li><Link className="hover:text-accent" href="/shop?category=Oversized">Oversized</Link></li>
            <li><Link className="hover:text-accent" href="/shop?category=Zip-Up">Zip-Up</Link></li>
          </ul>
        </nav>
        <nav aria-label="Help">
          <h3 className="font-bold">Help</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link className="hover:text-accent" href="/order-lookup">Track your order</Link></li>
            <li><Link className="hover:text-accent" href="/size-guide">Size guide</Link></li>
            <li><Link className="hover:text-accent" href="/returns">Delivery &amp; exchange</Link></li>
            <li><Link className="hover:text-accent" href="/contact">Contact us</Link></li>
          </ul>
        </nav>
        <div className="col-span-2 sm:col-span-1">
          <h3 className="font-bold">Good to know</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>Cash on delivery, nationwide</li>
            <li>Free delivery over Rs. 8,000</li>
            <li>7-day easy size exchange</li>
            <li>Dispatch within 48 hours</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line px-4 py-4 text-center text-[13px] sm:py-5 sm:text-sm text-muted">
        © {new Date().getFullYear()} Smart Wearz. Crafted with care.
      </div>
    </footer>
  );
}
