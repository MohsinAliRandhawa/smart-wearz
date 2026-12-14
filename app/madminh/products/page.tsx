import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { repo } from "@/lib/repo";
import { pkr } from "@/lib/format";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await repo.listProducts();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Products</h1>
          <p className="mt-1 text-muted">
            {products.length} products · edit titles, photos, prices and stock here.
          </p>
        </div>
        <Link href="/madminh/products/new" className="btn btn-ac btn-sm">
          <Plus size={17} className="h-4 w-4 sm:h-[17px] sm:w-[17px]" aria-hidden /> Add product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-line bg-card p-8 sm:mt-8 sm:rounded-3xl sm:p-14 text-center">
          <p className="font-display text-xl font-bold">No products yet</p>
          <p className="mt-1 text-muted">Add your first hoodie to start selling.</p>
          <Link href="/madminh/products/new" className="btn btn-ac mt-6">Add product</Link>
        </div>
      ) : (
        <>
        <div className="mt-7 space-y-3 md:hidden">
          {products.map((product) => {
            const stock = product.variants.reduce((sum, v) => sum + v.stock, 0);
            return (
              <div key={product.id} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
                <Image src={product.imageUrl} alt="" width={112} height={112} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{product.name}</p>
                  <p className="text-xs text-muted">{product.category} · {pkr(product.price)} · Stock {stock}</p>
                  <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${product.active ? "bg-emerald-100 text-emerald-900" : "bg-line text-muted"}`}>
                    {product.active ? "Live" : "Hidden"}
                  </span>
                </div>
                <Link href={`/madminh/products/${product.id}`} className="btn btn-ghost btn-sm shrink-0" aria-label={`Edit ${product.name}`}>
                  <Pencil size={15} aria-hidden /> Edit
                </Link>
              </div>
            );
          })}
        </div>
        <div className="mt-7 hidden overflow-x-auto rounded-2xl sm:mt-8 sm:rounded-3xl border border-line bg-card md:block">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="px-4 sm:px-6 py-4">Product</th>
                <th className="px-4 sm:px-6 py-4">Category</th>
                <th className="px-4 sm:px-6 py-4">Price</th>
                <th className="px-4 sm:px-6 py-4">Stock</th>
                <th className="px-4 sm:px-6 py-4">Status</th>
                <th className="px-4 sm:px-6 py-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const stock = product.variants.reduce((sum, v) => sum + v.stock, 0);
                return (
                  <tr key={product.id} className="border-b border-line last:border-0">
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <Image
                          src={product.imageUrl}
                          alt=""
                          width={112}
                          height={112}
                          className="h-11 w-11 shrink-0 rounded-xl object-cover sm:h-14 sm:w-14"
                        />
                        <div>
                          <p className="font-bold">{product.name}</p>
                          <p className="break-all text-xs text-muted">/{product.slug}</p>
                          {product.featured ? (
                            <span className="mt-1 inline-block rounded-full bg-sel px-2 py-0.5 text-[11px] font-bold text-accent">
                              FEATURED
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">{product.category}</td>
                    <td className="px-4 sm:px-6 py-4 font-semibold">{pkr(product.price)}</td>
                    <td className="px-4 sm:px-6 py-4">
                      {stock} across {product.variants.length} variants
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          product.active ? "bg-emerald-100 text-emerald-900" : "bg-line text-muted"
                        }`}
                      >
                        {product.active ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right">
                      <Link
                        href={`/madminh/products/${product.id}`}
                        className="btn btn-ghost btn-sm"
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil size={15} aria-hidden /> Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </>
  );
}
