import Link from "next/link";
import { notFound } from "next/navigation";
import { repo } from "@/lib/repo";
import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const product = await repo.getProductById(id);
  if (!product) notFound();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Edit product</h1>
          <p className="mt-1 text-muted">{product.name}</p>
        </div>
        <Link
          href={`/products/${product.slug}`}
          className="btn btn-ghost btn-sm"
          target="_blank"
          rel="noreferrer"
        >
          View in store
        </Link>
      </div>
      <ProductForm product={product} />
    </>
  );
}
