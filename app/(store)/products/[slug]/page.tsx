import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/data";
import { siteUrl as getSiteUrl } from "@/lib/site-url";
import { ProductPicker } from "@/components/store/product-picker";
import { ProductCard } from "@/components/store/product-card";
import { Reveal } from "@/components/store/reveal";

export const dynamic = "force-dynamic";

// No generateStaticParams: the page is force-dynamic and production
// reads Firestore at request time, so the Vercel build never needs
// database access.

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: `${product.name} · Smart Wearz`,
      description: product.description,
      images: [product.imageUrl],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.category, product.id);
  const inStock = product.variants.some((v) => v.stock > 0);
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.imageUrl.startsWith("http")
      ? product.imageUrl
      : `${siteUrl}${product.imageUrl}`,
    category: product.category,
    brand: { "@type": "Brand", name: "Smart Wearz" },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: "PKR",
      price: product.price,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-8 sm:px-5 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav className="mb-5 flex flex-wrap gap-x-1 text-[13px] text-muted sm:mb-8 sm:text-sm" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-accent">Home</Link>
        <span aria-hidden> / </span>
        <Link href="/shop" className="hover:text-accent">Shop</Link>
        <span aria-hidden> / </span>
        <span className="max-w-[180px] truncate font-medium text-ink sm:max-w-none">{product.name}</span>
      </nav>

      <ProductPicker product={product} />

      <div className="mt-10 grid gap-3 sm:mt-16 sm:gap-5 md:grid-cols-3">
        {[
          ["Fabric", "300+ GSM brushed fleece, cotton-rich blend with a soft inner lining."],
          ["Fit", "Regular fit with ribbed cuffs and hem. Oversized styles run roomy — size down for a regular look."],
          ["Care", "Machine wash cold, inside out. Tumble dry low. Do not iron the print or embroidery."],
        ].map(([title, text]) => (
          <div key={title} className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-6">
            <h2 className="text-base font-bold sm:text-lg">{title}</h2>
            <p className="mt-1.5 text-sm text-muted sm:text-base">{text}</p>
          </div>
        ))}
      </div>

      {related.length > 0 ? (
        <div className="mt-12 sm:mt-20">
          <h2 className="text-[24px] sm:text-[clamp(26px,3.5vw,38px)] font-extrabold">You may also like</h2>
          <div className="mt-5 grid grid-cols-2 sm:mt-8 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((item, i) => (
              <Reveal key={item.id} delay={i * 80}>
                <ProductCard product={item} />
              </Reveal>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
