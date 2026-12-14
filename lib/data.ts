import { repo, type Product } from "@/lib/repo";

export type ProductWithVariants = Product;

export async function getFeaturedProducts() {
  const products = await repo.listProducts();
  return products.filter((p) => p.active && p.featured).slice(0, 8);
}

export async function getAllActiveProducts() {
  const products = await repo.listProducts();
  return products.filter((p) => p.active);
}

export async function getProductBySlug(slug: string) {
  const product = await repo.getProductBySlug(slug);
  return product?.active ? product : null;
}

export async function getRelatedProducts(category: string, excludeId: string) {
  const products = (await repo.listProducts()).filter(
    (p) => p.active && p.id !== excludeId,
  );
  const related = products.filter((p) => p.category === category).slice(0, 4);
  if (related.length >= 2) return related;
  return [...products]
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 4);
}

export function variantPrice(
  product: { price: number },
  variant: { priceOverride: number | null },
): number {
  return variant.priceOverride ?? product.price;
}
