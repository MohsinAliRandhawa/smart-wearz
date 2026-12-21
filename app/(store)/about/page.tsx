import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, RotateCcw, Shirt, Truck } from "lucide-react";
import { Reveal } from "@/components/store/reveal";

export const metadata: Metadata = {
  title: "Why Smart Wearz",
  description: "Heavyweight 300+ GSM fleece hoodies made to last, with cash on delivery across Pakistan.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 sm:px-5 sm:py-16">
      <Reveal>
        <h1 className="max-w-2xl text-[30px] sm:text-[clamp(34px,5vw,56px)] font-extrabold leading-tight">
          Wear the calm. <span className="text-accent">Own the day.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] sm:mt-5 sm:text-lg leading-relaxed text-muted">
          Smart Wearz started with a simple frustration: hoodies that looked great in
          photos and felt thin in real life. So we make one thing properly — heavyweight
          300+ GSM fleece hoodies, brushed soft inside, sharp outside, and stitched to
          hold their shape wash after wash.
        </p>
        <p className="mt-3 max-w-2xl text-[15px] sm:mt-4 sm:text-lg leading-relaxed text-muted">
          Every order is confirmed personally before dispatch, delivered nationwide with
          cash on delivery, and backed by a 7-day size exchange. No card, no risk —
          open your parcel, check it, then pay.
        </p>
      </Reveal>

      <div className="mt-9 grid gap-3 sm:mt-14 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Shirt, title: "300+ GSM Fleece", text: "Thick, brushed inside and built to last season after season." },
          { icon: Truck, title: "Fast Delivery", text: "Dispatched within 48 hours, at your door in 3–5 working days." },
          { icon: Banknote, title: "Cash on Delivery", text: "Pay the rider when your parcel arrives. Simple and safe." },
          { icon: RotateCcw, title: "Easy Exchange", text: "Wrong size? Exchange within 7 days, no questions asked." },
        ].map((item, i) => (
          <Reveal key={item.title} delay={i * 80}>
            <div className="h-full rounded-2xl border border-line bg-card p-4 sm:rounded-[22px] sm:p-6 transition hover:-translate-y-2 hover:border-accent">
              <span className="grid h-11 w-11 place-items-center rounded-xl sm:h-[54px] sm:w-[54px] sm:rounded-2xl bg-sel text-accent">
                <item.icon size={26} className="h-[22px] w-[22px] sm:h-[26px] sm:w-[26px]" aria-hidden />
              </span>
              <h2 className="mt-3 text-base font-bold sm:mt-4 sm:text-lg">{item.title}</h2>
              <p className="mt-1 text-sm text-muted sm:text-base">{item.text}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-9 text-center sm:mt-14">
        <Link href="/shop" className="btn btn-ac">Shop the collection</Link>
      </Reveal>
    </section>
  );
}
