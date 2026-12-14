"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Settings, ShoppingCart } from "lucide-react";

const NAV = [
  { href: "/madminh", label: "Dashboard", icon: LayoutDashboard },
  { href: "/madminh/products", label: "Products", icon: Package },
  { href: "/madminh/orders", label: "Orders", icon: ShoppingCart },
  { href: "/madminh/settings", label: "Settings", icon: Settings },
];

export function isActive(pathname: string, href: string) {
  return href === "/madminh" ? pathname === href : pathname === href || pathname.startsWith(href + "/");
}

export function AdminSidebarNav() {
  const pathname = usePathname() ?? "";
  return (
    <nav className="hidden px-3 pb-3 sm:px-4 md:flex md:flex-1 md:flex-col md:gap-2 md:overflow-visible md:py-2 lg:pb-4" aria-label="Admin">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-medium lg:min-h-0 lg:gap-2.5 lg:px-4 lg:py-2.5 lg:text-base transition hover:bg-white/10 ${
            isActive(pathname, item.href) ? "bg-accent text-white hover:bg-accent" : ""
          }`}
        >
          <item.icon size={18} className="h-4 w-4 lg:h-[18px] lg:w-[18px]" aria-hidden /> {item.label}
        </Link>
      ))}
    </nav>
  );
}
