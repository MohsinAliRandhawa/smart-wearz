"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { SIZES } from "@/lib/format";

export type ShopFilterValues = {
  q: string;
  category: string;
  size: string;
  color: string;
  sort: string;
  maxPrice: number;
};

/**
 * Filter icon button; clicking it opens the filter panel as a drawer
 * from the side (MOON's request — no always-open filter form).
 */
export function ShopFilters({
  categories,
  colors,
  values,
  activeCount,
}: {
  categories: string[];
  colors: string[];
  values: ShopFilterValues;
  activeCount: number;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const [form, setForm] = useState(values);
  useEffect(() => { setForm(values); }, [values.q, values.category, values.size, values.color, values.sort, values.maxPrice]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-2 text-[13px] sm:min-h-11 sm:gap-2 sm:px-4 sm:text-sm font-semibold transition hover:border-accent"
      >
        <SlidersHorizontal size={18} className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
        Filters
        {activeCount > 0 ? (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
            {activeCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Filter products">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-ink/45 backdrop-blur-[2px]"
          />
          <div className="drawer absolute right-0 top-0 flex h-full w-[92vw] max-w-sm flex-col overflow-y-auto bg-card p-4 sm:p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Filters</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close filters"
                className="grid h-10 w-10 place-items-center rounded-full border border-line transition hover:border-accent"
              >
                <X size={18} className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" aria-hidden />
              </button>
            </div>

            <form method="get" action="/shop" className="mt-2">
              <label className="label" htmlFor="f-q">Search</label>
              <div className="relative">
                <Search
                  size={17}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden
                />
                <input
                  id="f-q"
                  name="q"
                  value={form.q} onChange={(e) => setForm({ ...form, q: e.target.value })}
                  placeholder="Search hoodies…"
                  className="input !pr-10"
                />
              </div>

              <label className="label" htmlFor="f-category">Style</label>
              <select id="f-category" name="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input">
                <option value="">All styles</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <label className="label" htmlFor="f-size">Size in stock</label>
              <select id="f-size" name="size" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} className="input">
                <option value="">Any size</option>
                {SIZES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              <label className="label" htmlFor="f-color">Colour in stock</label>
              <select id="f-color" name="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="input">
                <option value="">Any colour</option>
                {colors.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <label className="label" htmlFor="f-maxPrice">Max price</label>
              <select
                id="f-maxPrice"
                name="maxPrice"
                value={form.maxPrice || ""} onChange={(e) => setForm({ ...form, maxPrice: Number(e.target.value) || 0 })}
                className="input"
              >
                <option value="">Any price</option>
                <option value="4500">Up to Rs. 4,500</option>
                <option value="5000">Up to Rs. 5,000</option>
                <option value="5500">Up to Rs. 5,500</option>
              </select>

              <label className="label" htmlFor="f-sort">Sort</label>
              <select id="f-sort" name="sort" value={form.sort} onChange={(e) => setForm({ ...form, sort: e.target.value })} className="input">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name A–Z</option>
              </select>

              <button type="submit" className="btn btn-ac mt-6 w-full">
                Apply filters
              </button>
              <button
                type="button"
                className="btn btn-ghost mt-2.5 w-full"
                onClick={() => {
                  setForm({ q: "", category: "", size: "", color: "", sort: "featured", maxPrice: 0 });
                  router.push("/shop");
                }}
              >
                Clear all filters
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
