import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Delivery & Exchange",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPage() {
  return (
    <section className="mx-auto max-w-[900px] px-4 py-10 sm:px-5 sm:py-16">
      <h1 className="text-[28px] sm:text-[clamp(32px,4.5vw,48px)] font-extrabold">Delivery &amp; exchange</h1>

      <div className="mt-8 space-y-3 sm:mt-10 sm:space-y-5">
        {[
          {
            title: "Delivery charges",
            body: "Flat Rs. 250 nationwide. Orders of Rs. 8,000 or more are delivered free. The exact total is always shown before you place your order.",
          },
          {
            title: "Delivery time",
            body: "We confirm every order by call or WhatsApp, dispatch within 48 hours, and delivery usually takes 3–5 working days depending on your city.",
          },
          {
            title: "Cash on delivery",
            body: "Pay the rider in cash when your parcel arrives. Please keep the exact amount ready and check your hoodie before paying.",
          },
          {
            title: "7-day size exchange",
            body: "Wrong size? Message us within 7 days of delivery and we will exchange it for another size of the same style, subject to stock. The hoodie must be unworn, unwashed and with tags attached.",
          },
          {
            title: "Damaged or wrong item",
            body: "If you receive a damaged or incorrect item, contact us within 48 hours with a photo and we will replace it or refund you in full, including delivery.",
          },
          {
            title: "Refunds",
            body: "Approved refunds for cancelled or returned orders are sent to your bank or mobile wallet within 3–5 working days after we receive the item back.",
          },
        ].map((item) => (
          <article key={item.title} className="rounded-2xl border border-line bg-card p-5 sm:rounded-3xl sm:p-7">
            <h2 className="text-base font-bold sm:text-lg">{item.title}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted sm:text-base">{item.body}</p>
          </article>
        ))}
      </div>

      <p className="mt-6 text-[15px] text-muted sm:mt-8 sm:text-base">
        Need help with an exchange?{" "}
        <Link href="/contact" className="font-semibold text-accent hover:underline">
          Contact us
        </Link>{" "}
        with your order number.
      </p>
    </section>
  );
}
