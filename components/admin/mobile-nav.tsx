"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive } from "@/components/admin/sidebar-nav";
import { useEffect, useState } from "react";
import { ExternalLink, LayoutDashboard, LogOut, Menu, Package, Settings, ShoppingCart, X } from "lucide-react";

const NAV = [
  { href: "/madminh", label: "Dashboard", icon: LayoutDashboard },
  { href: "/madminh/products", label: "Products", icon: Package },
  { href: "/madminh/orders", label: "Orders", icon: ShoppingCart },
  { href: "/madminh/settings", label: "Settings", icon: Settings },
];

export function AdminMobileNav({ logoutAction }: { logoutAction: () => Promise<void> }) {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeMenu = () => {
    setClosing(true);
    window.setTimeout(() => { setOpen(false); setClosing(false); }, 110);
  };
  useEffect(() => {
    if (!open) return;
    const close = () => closeMenu();
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("touchmove", close, { passive: true });
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("touchmove", close);
    };
  }, [open]);
  return (
    <div className="relative md:hidden">
      <button
        type="button"
        aria-label="Toggle admin menu"
        aria-expanded={open}
        onClick={() => (open ? closeMenu() : setOpen(true))}
        className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-line bg-card text-ink transition hover:bg-sel"
      >
        {open ? <X size={19} aria-hidden /> : <Menu size={19} aria-hidden />}
      </button>
      {open ? (
        <>
          <button type="button" aria-label="Close menu" className="fixed inset-0 z-20 cursor-default bg-transparent" onClick={closeMenu} />
          <nav
            aria-label="Admin mobile"
            className={`${closing ? "menu-out" : "menu-pop"} absolute right-0 top-[calc(100%+10px)] z-30 w-60 rounded-3xl border border-white/60 bg-white/92 p-2 text-ink shadow-2xl shadow-ink/20 backdrop-blur-3xl backdrop-saturate-200`}
          >
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={`flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-[15px] font-medium transition hover:bg-white/85 ${isActive(pathname, item.href) ? "bg-accent text-white hover:bg-accent" : ""}`}
              >
                <item.icon size={18} aria-hidden /> {item.label}
              </Link>
            ))}
            <div className="my-1.5 border-t border-ink/10" />
            <Link href="/" onClick={closeMenu} className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-[15px] font-medium transition hover:bg-white/85">
              <ExternalLink size={18} aria-hidden /> View store
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-left text-[15px] font-medium transition hover:bg-white/85">
                <LogOut size={18} aria-hidden /> Log out
              </button>
            </form>
          </nav>
        </>
      ) : null}
    </div>
  );
}
