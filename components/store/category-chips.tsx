import Link from "next/link";

/**
 * Threadheads-style category chip row for the hoodies collection.
 * Chips link into the shop with the matching filter; `active` marks the
 * chip that matches the current shop view.
 */
export function CategoryChips({
  categories,
  active = "all",
}: {
  categories: string[];
  active?: string;
}) {
  const chips = [
    { key: "all", label: "All", href: "/shop" },
    { key: "new", label: "New Arrivals", href: "/shop?collection=new" },
    { key: "best", label: "Bestsellers", href: "/shop?collection=best" },
    ...categories.map((category) => ({
      key: `category:${category}`,
      label: category,
      href: `/shop?category=${encodeURIComponent(category)}`,
    })),
  ];

  return (
    <nav
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      aria-label="Hoodie categories"
    >
      {chips.map((chip) => {
        const isActive = chip.key === active;
        return (
          <Link
            key={chip.key}
            href={chip.href}
            aria-current={isActive ? "page" : undefined}
            className={`shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition sm:px-4 sm:text-sm ${
              isActive
                ? "border-ink bg-ink text-bg"
                : "border-line bg-card hover:border-accent hover:text-accent"
            }`}
          >
            {chip.label}
          </Link>
        );
      })}
    </nav>
  );
}
