import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <>
      <h1 className="text-2xl font-extrabold sm:text-3xl">Add product</h1>
      <ProductForm />
    </>
  );
}
