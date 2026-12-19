const PRODUCTION_URL = "https://www.smartwearz.online";

export function siteUrl(): string {
  const raw = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  if (!raw) {
    return process.env.NODE_ENV === "production" ? PRODUCTION_URL : "http://localhost:3000";
  }
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    // Canonical/SEO URLs must always point at the real domain, never at a
    // Vercel deployment address left behind in an old env var.
    if (url.hostname.endsWith(".vercel.app")) return PRODUCTION_URL;
    return url.origin;
  } catch {
    return process.env.NODE_ENV === "production" ? PRODUCTION_URL : "http://localhost:3000";
  }
}
