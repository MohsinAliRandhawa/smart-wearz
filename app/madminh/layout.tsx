import Link from "next/link";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { ExternalLink, LayoutDashboard, LogOut, Package, Settings, ShoppingCart } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { adminLogout } from "@/lib/actions";
import { AdminMobileNav } from "@/components/admin/mobile-nav";
import { AdminSidebarNav } from "@/components/admin/sidebar-nav";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = (await headers()).get("x-pathname") ?? "";
  const authed = await isAdmin();
  const isLogin = pathname === "/madminh/login";

  if (!authed || isLogin) {
    return <main className="min-h-screen bg-bg">{children}</main>;
  }

  const nav = [
    { href: "/madminh", label: "Dashboard", icon: LayoutDashboard },
    { href: "/madminh/products", label: "Products", icon: Package },
    { href: "/madminh/orders", label: "Orders", icon: ShoppingCart },
    { href: "/madminh/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-bg">
      <aside className="bg-bg text-ink md:bg-ink md:text-bg md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:w-[250px] md:flex-col md:overflow-y-auto md:border-b-0">
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 lg:py-5 lg:block">
          <Link href="/madminh" className="font-display text-lg font-extrabold lg:text-xl">
            <span className="inline-flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-dark.png" alt="" className="logo-dark-img h-8 w-auto md:hidden" /><img src="/logo-light.png" alt="" className="logo-light-img h-8 w-auto md:!block" />
              Smart Wearz
            </span>
          </Link>
          <p className="hidden text-sm text-bg/60 lg:mt-1 lg:block">Admin panel</p>
          <AdminMobileNav logoutAction={adminLogout} />
        </div>
        <AdminSidebarNav />
        <div className="hidden px-3 pb-4 sm:px-4 md:flex md:flex-col md:gap-2 lg:pb-5">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 py-2 text-sm font-medium lg:min-h-0 lg:gap-2.5 lg:px-4 lg:py-2.5 lg:text-base transition hover:bg-white/10"
          >
            <ExternalLink size={18} className="h-4 w-4 lg:h-[18px] lg:w-[18px]" aria-hidden /> View store
          </Link>
          <form action={adminLogout}>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 py-2 text-sm font-medium lg:min-h-0 lg:gap-2.5 lg:px-4 lg:py-2.5 lg:text-base transition hover:bg-white/10"
            >
              <LogOut size={18} className="h-4 w-4 lg:h-[18px] lg:w-[18px]" aria-hidden /> Log out
            </button>
          </form>
        </div>
      </aside>
      <div aria-hidden className="h-px bg-ink md:hidden" />
      <main className="min-w-0 px-4 py-6 sm:px-5 md:ml-[250px] lg:px-10 lg:py-8">{children}</main>
    </div>
  );
}
