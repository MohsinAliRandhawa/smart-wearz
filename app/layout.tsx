import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Smart Wearz — Premium Hoodies",
    template: "%s · Smart Wearz",
  },
  description:
    "Heavyweight 300+ GSM fleece hoodies with cash on delivery across Pakistan. Free delivery over Rs. 8,000.",
  openGraph: {
    title: "Smart Wearz — Premium Hoodies",
    description: "Wear the calm. Own the day. 300+ GSM fleece hoodies, COD available.",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Smart Wearz — Wear the calm. Own the day.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Smart Wearz — Premium Hoodies",
    description: "Wear the calm. Own the day. 300+ GSM fleece hoodies, COD available.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Smart Wearz",
    url: siteUrl(),
    logo: `${siteUrl()}/logo-dark.png`,
    email: "smartwearzofficial@gmail.com",
    slogan: "Wear the calm. Own the day.",
  };
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#ffffff" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Plain font link (not next/font) so local runs work offline with
            system-font fallback instead of failing to fetch at build time. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        {/* Enables scroll-reveal only when JS is available. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');try{var t=localStorage.getItem('sw-theme');if(t==='dark'||(!t&&/SamsungBrowser/i.test(navigator.userAgent)))document.documentElement.classList.add('dark')}catch(e){}" }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
