// The one data layer pages and actions talk to.
//
// Backend selection:
//   FIREBASE_SERVICE_ACCOUNT_JSON set  -> Firebase Firestore (production)
//   not set                            -> Prisma + SQLite (local laptop)
//
// Server-only: never import from client components.

import { firestoreRepo } from "@/lib/repo-firestore";
import { prismaRepo } from "@/lib/repo-prisma";
import type { StoreRepo } from "@/lib/store-types";

export const usingFirestore = Boolean(
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
);

export const repo: StoreRepo = usingFirestore ? firestoreRepo : prismaRepo;

export type {
  DashboardData,
  LowStockVariant,
  Order,
  OrderItem,
  Product,
  Variant,
} from "@/lib/store-types";
