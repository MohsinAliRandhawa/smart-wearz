import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // firebase-admin is a server-only Node package; keep it out of the
  // bundler so it loads natively in production (Vercel) functions.
  serverExternalPackages: ["firebase-admin"],
  // MOON tests on his laptop + phone over the home Wi-Fi (LAN IP, e.g.
  // 192.168.x.x:3000). Next.js blocks cross-origin dev JS chunks by default,
  // which silently kills hydration: every button/input looks dead while
  // links still work. Allow private LAN origins in development only;
  // this has no effect on the production build.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  experimental: {
    serverActions: {
      // Same LAN testing: admin save/checkout server actions must not fail
      // the host comparison when opened via the laptop's LAN IP.
      allowedOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
    },
  },
  async redirects() {
    // There is no customer account feature; old /account bookmarks go to
    // order tracking instead of a dead page.
    return [{ source: "/account", destination: "/order-lookup", permanent: false }];
  },
  images: {
    // Demo product art is local SVG; admin can later paste any https photo URL.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
};

export default nextConfig;
