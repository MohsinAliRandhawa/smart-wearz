import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MessageCircle, PackageSearch } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const whatsapp = (process.env.WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  return (
    <section className="mx-auto max-w-[900px] px-4 py-10 sm:px-5 sm:py-16">
      <h1 className="text-[28px] sm:text-[clamp(32px,4.5vw,48px)] font-extrabold">Contact us</h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-lg">
        Questions about sizing, delivery or an order you placed? Reach us on WhatsApp
        or email and we will get back to you the same day.
      </p>

      <div className="mt-8 grid gap-3 sm:mt-10 sm:gap-5 sm:grid-cols-2">
        <a
          href={`https://wa.me/${whatsapp}?text=Assalamualaikum%2C%20I%20have%20a%20question%20about%20Smart%20Wearz`}
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl border border-line bg-card p-5 sm:rounded-3xl sm:p-7 transition hover:-translate-y-1 hover:border-accent"
        >
          <MessageCircle size={30} className="h-6 w-6 text-emerald-600 sm:h-[30px] sm:w-[30px]" aria-hidden />
          <h2 className="mt-3 text-base font-bold sm:mt-4 sm:text-lg">WhatsApp</h2>
          <p className="mt-1 break-words text-sm text-muted sm:text-base">Fastest way to reach us for orders and sizing help.</p>
          <p className="mt-3 font-semibold text-accent">Chat on WhatsApp →</p>
        </a>
        <a
          href="mailto:smartwearzofficial@gmail.com?subject=Smart%20Wearz%20question"
          className="rounded-2xl border border-line bg-card p-5 sm:rounded-3xl sm:p-7 transition hover:-translate-y-1 hover:border-accent"
        >
          <Mail size={30} className="h-6 w-6 text-accent sm:h-[30px] sm:w-[30px]" aria-hidden />
          <h2 className="mt-3 text-base font-bold sm:mt-4 sm:text-lg">Email</h2>
          <p className="mt-1 break-words text-sm text-muted sm:text-base">smartwearzofficial@gmail.com</p>
          <p className="mt-3 font-semibold text-accent">Send an email →</p>
        </a>
        <div className="rounded-2xl border border-line bg-card p-5 sm:rounded-3xl sm:p-7">
          <Clock size={30} className="h-6 w-6 text-accent sm:h-[30px] sm:w-[30px]" aria-hidden />
          <h2 className="mt-3 text-base font-bold sm:mt-4 sm:text-lg">Hours</h2>
          <p className="mt-1 break-words text-sm text-muted sm:text-base">Monday to Saturday, 10am – 8pm (PKT).</p>
        </div>
        <Link
          href="/order-lookup"
          className="rounded-2xl border border-line bg-card p-5 sm:rounded-3xl sm:p-7 transition hover:-translate-y-1 hover:border-accent"
        >
          <PackageSearch size={30} className="h-6 w-6 text-accent sm:h-[30px] sm:w-[30px]" aria-hidden />
          <h2 className="mt-3 text-base font-bold sm:mt-4 sm:text-lg">Track an order</h2>
          <p className="mt-1 break-words text-sm text-muted sm:text-base">Check your order status with your order number and phone.</p>
          <p className="mt-3 font-semibold text-accent">Track now →</p>
        </Link>
      </div>

    </section>
  );
}
