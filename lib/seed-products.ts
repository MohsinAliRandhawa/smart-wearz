// Demo catalog shared by the local Prisma seed and the Firestore seed
// so both databases start with exactly the same 8 hoodies / 80 variants.

export const SEED_SIZES = ["S", "M", "L", "XL", "XXL"] as const;

export type SeedProduct = {
  name: string;
  slug: string;
  description: string;
  details: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  imageUrl: string;
  color: string;
  bgColor: string;
  badge?: string;
  featured?: boolean;
  colors: string[];
  stockPerVariant: number;
};

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    name: "Cloud Classic Hoodie",
    slug: "cloud-classic-hoodie",
    description: "Our signature heavyweight pullover in warm off-white.",
    details:
      "300+ GSM brushed fleece, double-lined hood, kangaroo pocket and ribbed cuffs that hold their shape wash after wash.",
    category: "Pullover",
    price: 4499,
    compareAtPrice: 5499,
    imageUrl: "/products/cloud-classic.svg",
    color: "#f1efe9",
    bgColor: "#e9e6ff",
    badge: "BESTSELLER",
    featured: true,
    colors: ["Off White", "Stone"],
    stockPerVariant: 12,
  },
  {
    name: "Sage Oversized Hoodie",
    slug: "sage-oversized-hoodie",
    description: "Relaxed oversized fit in a calming sage green.",
    details:
      "Dropped shoulders, roomy body and a soft-touch finish. Size down for a regular fit.",
    category: "Oversized",
    price: 4799,
    imageUrl: "/products/sage-oversized.svg",
    color: "#9fb8a0",
    bgColor: "#e5f0e4",
    badge: "NEW",
    featured: true,
    colors: ["Sage", "Olive"],
    stockPerVariant: 9,
  },
  {
    name: "Midnight Zip Hoodie",
    slug: "midnight-zip-hoodie",
    description: "Full-zip hoodie with a brushed inner lining.",
    details:
      "Metal zip, split kangaroo pockets and a structured hood. Layer it over anything.",
    category: "Zip-Up",
    price: 5299,
    compareAtPrice: 6299,
    imageUrl: "/products/midnight-zip.svg",
    color: "#2b2f48",
    bgColor: "#dfe3f7",
    featured: true,
    colors: ["Midnight", "Charcoal"],
    stockPerVariant: 10,
  },
  {
    name: "Sunset Terracotta Hoodie",
    slug: "sunset-terracotta-hoodie",
    description: "Bold terracotta with a soft-touch finish.",
    details:
      "Garment-dyed for a lived-in feel, with tonal drawstrings and a cosy brushed interior.",
    category: "Pullover",
    price: 4999,
    imageUrl: "/products/sunset-terracotta.svg",
    color: "#d9775a",
    bgColor: "#ffe6dc",
    featured: true,
    colors: ["Terracotta", "Rust"],
    stockPerVariant: 7,
  },
  {
    name: "Arctic Blue Hoodie",
    slug: "arctic-blue-hoodie",
    description: "Cool arctic blue pullover with a clean minimal look.",
    details: "300+ GSM fleece, tonal embroidery and a double-lined hood.",
    category: "Pullover",
    price: 4699,
    imageUrl: "/products/arctic-blue.svg",
    color: "#7fa8c9",
    bgColor: "#e0eef8",
    colors: ["Arctic Blue", "Sky"],
    stockPerVariant: 8,
  },
  {
    name: "Charcoal Essential Hoodie",
    slug: "charcoal-essential-hoodie",
    description: "The everyday charcoal hoodie every wardrobe needs.",
    details: "Heavyweight fleece with a regular fit and reinforced stitching.",
    category: "Essential",
    price: 4299,
    compareAtPrice: 4999,
    imageUrl: "/products/charcoal-essential.svg",
    color: "#3a3a42",
    bgColor: "#e8e8ec",
    colors: ["Charcoal", "Black"],
    stockPerVariant: 14,
  },
  {
    name: "Lavender Dream Hoodie",
    slug: "lavender-dream-hoodie",
    description: "Soft lavender with an oversized, relaxed drape.",
    details: "Brushed interior, dropped shoulders and ribbed side gussets.",
    category: "Oversized",
    price: 4899,
    imageUrl: "/products/lavender-dream.svg",
    color: "#b9a7e6",
    bgColor: "#efeaff",
    badge: "LIMITED",
    colors: ["Lavender", "Lilac"],
    stockPerVariant: 6,
  },
  {
    name: "Forest Trail Zip Hoodie",
    slug: "forest-trail-zip-hoodie",
    description: "Deep forest green zip-up built for cooler evenings.",
    details: "Full zip, chest pocket and a warm brushed lining.",
    category: "Zip-Up",
    price: 5499,
    imageUrl: "/products/forest-trail.svg",
    color: "#2f5d50",
    bgColor: "#dff0e8",
    colors: ["Forest", "Pine"],
    stockPerVariant: 8,
  },
];

export function seedSkuFor(slug: string, size: string, color: string) {
  const base = slug.replace(/-hoodie$/, "").replace(/-/g, "").slice(0, 10).toUpperCase();
  const c = color.replace(/\s+/g, "").slice(0, 4).toUpperCase();
  return `SW-${base}-${c}-${size}`;
}

