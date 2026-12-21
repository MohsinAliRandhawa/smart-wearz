import type { Metadata } from "next";
import Link from "next/link";
import { repo } from "@/lib/repo";
import { ProductCard } from "@/components/store/product-card";
import { ShopFilters } from "@/components/store/shop-filters";
import { SortSelect } from "@/components/store/sort-select";
import { CategoryChips } from "@/components/store/category-chips";
import { Reveal } from "@/components/store/reveal";
import { fuzzySearchProducts } from "@/lib/fuzzy-search";

export const metadata: Metadata = {
  title: "Shop Hoodies",
  description: "Browse the full Smart Wearz hoodie collection. Cash on delivery across Pakistan.",
  alternates: { canonical: "/shop" },
};
export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  category?: string;
  size?: string;
  color?: string;
  maxPrice?: string;
  sort?: string;
  collection?: string;
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const category = params.category ?? "";
  const size = params.size ?? "";
  const color = params.color ?? "";
  const maxPrice = Number(params.maxPrice) || 0;
  const sort = params.sort ?? "featured";
  const collection = params.collection === "new" || params.collection === "best"
    ? params.collection
    : "";

  const allProducts = await repo.listProducts();
  const all = allProducts.filter((p) => p.active);
  const filtered = all
    .filter((p) => collection !== "best" || p.featured)
    .filter((p) => !category || p.category === category)
    .filter((p) => maxPrice <= 0 || p.price <= maxPrice)
    .filter(
      (p) =>
        !(size || color) ||
        p.variants.some(
          (v) =>
            v.stock > 0 &&
            (!size || v.size === size) &&
            (!color || v.color === color),
        ),
    )
    .sort((a, b) =>
      sort === "price-asc"
        ? a.price - b.price
        : sort === "price-desc"
          ? b.price - a.price
          : sort === "name"
            ? a.name.localeCompare(b.name)
            : sort === "newest" || collection === "new"
              ? b.createdAt.getTime() - a.createdAt.getTime()
              : Number(b.featured) - Number(a.featured) ||
                a.createdAt.getTime() - b.createdAt.getTime(),
    );

  const products = q ? fuzzySearchProducts(filtered, q) : filtered;

  const categories = [...new Set(all.map((p) => p.category))].sort();
  const colors = [...new Set(all.flatMap((p) => p.variants.map((v) => v.color)))].sort();
  const activeCount =
    [q, category, size, color].filter(Boolean).length +
    (maxPrice > 0 ? 1 : 0) +
    (sort !== "featured" ? 1 : 0);
  const hasFilters = activeCount > 0;
  const activeChip = collection
    ? collection
    : category
      ? `category:${category}`
      : "all";
  const collectionTitle =
    collection === "new"
      ? "New Arrivals"
      : collection === "best"
        ? "Bestsellers"
        : category || "Hoodies";

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-8 sm:px-5 sm:py-14">
      <h1 className="bg-gradient-to-r from-ink from-40% to-accent bg-clip-text text-[28px] sm:text-[clamp(32px,4.5vw,48px)] font-extrabold text-transparent">
        {collectionTitle}
      </h1>
      <p className="mt-2 text-sm text-muted sm:text-base">
        {products.length} {products.length === 1 ? "hoodie" : "hoodies"}
        {hasFilters ? " match your filters" : " in the collection"} · Cash on delivery
      </p>

      <div className="mt-5 sm:mt-7">
        <CategoryChips categories={categories} active={activeChip} />
      </div>

      <div className="mt-4 flex flex-nowrap items-center gap-2 sm:flex-wrap sm:justify-between sm:gap-3">
        <ShopFilters
          categories={categories}
          colors={colors}
          values={{ q, category, size, color, sort, maxPrice }}
          activeCount={activeCount}
        />
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:flex-none sm:gap-2">
          <label className="hidden shrink-0 text-[13px] font-semibold min-[420px]:block sm:text-sm" htmlFor="sort-top">
            Sort by
          </label>
          <SortSelect value={sort} />
        </div>
      </div>

      {products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-card p-8 sm:mt-10 sm:rounded-3xl sm:p-14 text-center">
          <p className="font-display text-xl font-bold">No hoodies match those filters</p>
          <p className="mt-2 text-muted">Try a different size, colour or search word.</p>
          <Link href="/shop" className="btn btn-ac mt-6">See the full collection</Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 sm:mt-8 gap-3 sm:gap-5 lg:grid-cols-4">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={(i % 4) * 80}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
