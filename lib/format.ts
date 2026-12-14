export const DELIVERY_FEE = 250;
export const FREE_DELIVERY_THRESHOLD = 8000;
export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;

export function pkr(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

export function deliveryFeeFor(subtotal: number, productCharges?: number[]): number {
  if (subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0) return 0;
  if (productCharges && productCharges.length > 0) {
    return Math.max(...productCharges.map((c) => Math.max(0, c ?? DELIVERY_FEE)));
  }
  return DELIVERY_FEE;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
