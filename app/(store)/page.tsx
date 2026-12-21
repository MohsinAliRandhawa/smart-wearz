import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, RotateCcw, Shirt, Star, Truck } from "lucide-react";
import { getAllActiveProducts, getFeaturedProducts } from "@/lib/data";
import { getMarqueeLines } from "@/lib/settings";
import { Hero } from "@/components/store/hero";
import { ProductCard } from "@/components/store/product-card";
import { Reveal } from "@/components/store/reveal";
import { Newsletter } from "@/components/store/newsletter";
import { CategoryChips } from "@/components/store/category-chips";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const BENEFITS = [
  {
    icon: Shirt,
    title: "300+ GSM Fleece",
    text: "Thick, brushed inside and built to hold its shape wash after wash.",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    text: "Nationwide shipping in 3–5 working days, dispatched within 48 hours.",
  },
  {
    icon: Banknote,
    title: "Cash on Delivery",
    text: "Open your parcel, check it, then pay. No card needed, no risk.",
  },
  {
    icon: RotateCcw,
    title: "Easy Exchange",
    text: "Wrong size? Exchange within 7 days, no questions asked.",
  },
];

export default async function HomePage() {
  const [featured, all, marqueeLines] = await Promise.all([
    getFeaturedProducts(),
    getAllActiveProducts(),
    getMarqueeLines(),
  ]);
  const categories = [...new Set(all.map((p) => p.category))];
  const marquee = `${marqueeLines.join(" ✦ ")} ✦ `;

  return (
    <>
      <Hero
        swatches={featured.map((p) => ({
          name: p.name,
          slug: p.slug,
          color: p.color,
          imageUrl: p.imageUrl,
        }))}
      />

      <div className="marq bg-ink py-2.5 font-display text-[13px] font-semibold sm:py-3.5 sm:text-base text-bg" aria-hidden>
        <div className="marq-track">{marquee.repeat(6)}</div>
      </div>

      <section className="mx-auto max-w-[1180px] px-4 py-12 sm:px-5 sm:py-20">
        <Reveal>
          <h2 className="bg-gradient-to-r from-ink from-40% to-accent bg-clip-text text-[26px] sm:text-[clamp(30px,4vw,44px)] font-extrabold text-transparent">
            Hoodies
          </h2>
          <p className="mt-2 text-[15px] text-muted sm:text-base">
            {all.length} {all.length === 1 ? "hoodie" : "hoodies"} in the collection ·
            Pick your colour, choose your size, pay cash when it arrives.
          </p>
          <div className="mb-6 mt-5 sm:mb-8">
            <CategoryChips categories={categories} active="best" />
          </div>
        </Reveal>
        {featured.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-card p-8 sm:rounded-3xl sm:p-12 text-center">
            <p className="font-semibold">No products are live yet.</p>
            <p className="mt-1 text-sm text-muted">
              Add products from the admin panel and they will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featured.map((product, i) => (
              <Reveal key={product.id} delay={(i % 4) * 90}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
        <div className="mt-7 text-center sm:mt-10">
          <Link href="/shop" className="btn btn-ghost">
            View all hoodies
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 pb-12 sm:px-5 sm:pb-16">
        <dl className="grid grid-cols-2 gap-4 text-center sm:gap-6 lg:grid-cols-4">
          {[
            ["12,000+", "Happy customers"],
            ["COD", "Cash on delivery"],
            ["300+ GSM", "Heavyweight fleece"],
            ["48h", "Dispatch time"],
          ].map(([value, label]) => (
            <Reveal key={label}>
              <dt className="sr-only">{label}</dt>
              <dd className="bg-gradient-to-br from-accent to-accent2 bg-clip-text font-display text-[28px] sm:text-[clamp(34px,5vw,54px)] font-extrabold leading-tight text-transparent">
                {value}
              </dd>
              <dd className="text-sm font-medium text-muted sm:text-base">{label}</dd>
            </Reveal>
          ))}
        </dl>
      </section>


      {categories.length > 0 ? (
        <section className="mx-auto max-w-[1180px] px-4 pb-12 sm:px-5 sm:pb-20">
          <Reveal>
            <h2 className="text-[24px] sm:text-[clamp(26px,3.5vw,38px)] font-extrabold">Shop by style</h2>
          </Reveal>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-5 lg:grid-cols-4">
            {categories.map((category, i) => {
              const count = all.filter((p) => p.category === category).length;
              return (
                <Reveal key={category} delay={i * 80}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(category)}`}
                    className="group block h-full rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-7 transition hover:-translate-y-1.5 hover:border-accent hover:shadow-[0_24px_50px_rgb(91_91_240/.14)]"
                  >
                    <p className="font-display text-base font-bold group-hover:text-accent sm:text-xl">
                      {category}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {count} {count === 1 ? "hoodie" : "hoodies"}
                    </p>
                    <p className="mt-3 text-[13px] font-semibold text-accent sm:mt-4 sm:text-sm">Shop now →</p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-[1180px] px-4 pb-12 sm:px-5 sm:pb-20">
        <div className="grid gap-3 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit, i) => (
            <Reveal key={benefit.title} delay={i * 80}>
              <div className="h-full rounded-2xl border border-line bg-card p-4 transition hover:-translate-y-2 hover:border-accent hover:shadow sm:rounded-[22px] sm:p-6-[0_24px_50px_rgb(91_91_240/.13)]">
                <span className="grid h-11 w-11 place-items-center rounded-xl sm:h-[54px] sm:w-[54px] sm:rounded-2xl bg-sel text-accent">
                  <benefit.icon size={26} className="h-[22px] w-[22px] sm:h-[26px] sm:w-[26px]" aria-hidden />
                </span>
                <h3 className="mt-3 text-base font-bold sm:mt-4 sm:text-lg">{benefit.title}</h3>
                <p className="mt-1 text-sm text-muted sm:text-base">{benefit.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-12 text-center sm:px-5 sm:py-20">
        <Reveal>
          <h2 className="text-[24px] font-extrabold sm:text-[clamp(26px,3.5vw,38px)]">
            First to know, first to wear
          </h2>
          <p className="mx-auto mb-6 mt-2 max-w-md text-[15px] text-muted sm:mb-7 sm:text-base">
            New colours and restocks, straight to your inbox. No spam, only hoodies.
          </p>
          <Newsletter />
        </Reveal>
      </section>
    </>
  );
}
