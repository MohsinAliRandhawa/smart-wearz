"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { Plus, Save, Trash2, X } from "lucide-react";
import { SIZES, slugify } from "@/lib/format";
import { saveProduct, deleteProduct, type ActionState } from "@/lib/actions";

export type FormVariant = {
  id?: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  priceOverride: number | null;
};

export type FormProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  details: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  deliveryCharge?: number;
  imageUrl: string;
  images?: string[];
  color: string;
  bgColor: string;
  badge: string | null;
  featured: boolean;
  active: boolean;
  variants: FormVariant[];
};

const EMPTY: Omit<FormProduct, "id"> = {
  name: "",
  slug: "",
  description: "",
  details: "",
  category: "Pullover",
  price: 0,
  compareAtPrice: null,
  deliveryCharge: 250,
  imageUrl: "",
  color: "#9fb8a0",
  bgColor: "#e5f0e4",
  badge: null,
  featured: false,
  active: true,
  variants: SIZES.map((size) => ({
    size,
    color: "Default",
    sku: `SW-NEW-DEF-${size}`,
    stock: 10,
    priceOverride: null,
  })),
};

export function ProductForm({ product }: { product?: FormProduct }) {
  const initial = product ?? EMPTY;
  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [images, setImages] = useState<string[]>(
    initial.images?.length ? initial.images : initial.imageUrl ? [initial.imageUrl] : [],
  );
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function uploadPicture(file: File) {
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dqxsbnpf";
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "smartwearz_products";
    if (!cloud || !preset) {
      setUploadError("Picture upload is not set up yet. Paste an image URL for now.");
      return;
    }
    setUploading(true);
    setUploadError("");
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("upload_preset", preset);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok || !data.secure_url) throw new Error(data?.error?.message || "Upload failed");
      setImages((prev) => [...prev, data.secure_url]);
    } catch (e) {
      setUploadError(
        e instanceof Error && e.message
          ? `Upload failed: ${e.message}`
          : "Upload failed. Check your internet and try again, or paste an image URL.",
      );
    } finally {
      setUploading(false);
    }
  }
  const [variants, setVariants] = useState<FormVariant[]>(initial.variants);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    saveProduct.bind(null, product?.id ?? null),
    {},
  );

  const totalStock = useMemo(
    () => variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0),
    [variants],
  );

  function updateVariant(index: number, patch: Partial<FormVariant>) {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }

  function addVariant() {
    setVariants((prev) => [
      ...prev,
      {
        size: "M",
        color: "New Colour",
        sku: `SW-${slugify(name || "new").slice(0, 10).toUpperCase()}-${prev.length + 1}`,
        stock: 10,
        priceOverride: null,
      },
    ]);
  }


  return (
    <form
      action={formAction}
      noValidate
      onSubmit={(e) => {
        const form = e.currentTarget;
        const required = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("[required]"));
        let firstBad: HTMLElement | null = null;
        for (const field of required) {
          const bad = !field.value.trim();
          field.classList.toggle("field-error", bad);
          if (bad && !firstBad) firstBad = field;
        }
        if (firstBad) {
          e.preventDefault();
          firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
          firstBad.focus({ preventScroll: true });
        }
      }}
      onInput={(e) => {
        const t = e.target as HTMLInputElement;
        if (t.value && t.value.trim()) t.classList.remove("field-error");
      }}
      className="mt-6 grid min-w-0 items-start gap-4 sm:mt-8 sm:gap-6 xl:grid-cols-[1.5fr_1fr]">
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />

      <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-7">
        <h2 className="text-lg font-bold">Product details</h2>

        <label className="label" htmlFor="name">Title</label>
        <input
          id="name"
          name="name"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          className="input"
          placeholder="e.g. Cloud Classic Hoodie"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="slug">URL slug <span className="font-normal text-muted">(optional)</span></label>
            <input
              id="slug"
              name="slug"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugTouched(true);
              }}
              className="input"
              placeholder="Auto from title if left empty"
            />
          </div>
          <div>
            <label className="label" htmlFor="category">Category / style</label>
            <input
              id="category"
              name="category"
              required
              defaultValue={initial.category}
              className="input"
              list="categories"
            />
            <datalist id="categories">
              <option value="Pullover" />
              <option value="Oversized" />
              <option value="Zip-Up" />
              <option value="Essential" />
            </datalist>
          </div>
        </div>

        <label className="label" htmlFor="description">Short description</label>
        <input
          id="description"
          name="description"
          required
          defaultValue={initial.description}
          className="input"
          placeholder="One line shown on product cards"
        />

        <label className="label" htmlFor="details">Full details <span className="font-normal text-muted">(optional)</span></label>
        <textarea
          id="details"
          name="details"
          rows={3}
          defaultValue={initial.details}
          className="input"
          placeholder="Fabric, fit and anything else customers should know"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label" htmlFor="price">Price (Rs.)</label>
            <input id="price" name="price" type="number" min={1} required defaultValue={product ? initial.price : ""} placeholder="Enter price" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="compareAtPrice">Compare-at price <span className="font-normal text-muted">(optional)</span></label>
            <input
              id="compareAtPrice"
              name="compareAtPrice"
              type="number"
              min={1}
              defaultValue={initial.compareAtPrice ?? ""}
              className="input"
              placeholder="Optional"
            />
          </div>
          <div>
            <label className="label" htmlFor="deliveryCharge">Delivery charges (Rs.)</label>
            <input id="deliveryCharge" name="deliveryCharge" type="number" min={0} placeholder="0" defaultValue={initial.deliveryCharge ?? 250} className="input" />
            <p className="mt-1 text-xs text-muted">Set 0 to show Free delivery to customers.</p>
          </div>
          <div>
            <label className="label" htmlFor="badge">Badge <span className="font-normal text-muted">(optional)</span></label>
            <input
              id="badge"
              name="badge"
              defaultValue={initial.badge ?? ""}
              className="input"
              placeholder="e.g. BESTSELLER"
            />
          </div>
        </div>

        <label className="label" htmlFor="imageUrl">
          Product pictures
        </label>
        <input type="hidden" name="imageUrl" value={images[0] ?? ""} />
        <input type="hidden" name="images" value={JSON.stringify(images)} />
        {images.length > 0 ? (
          <div className="mb-3 space-y-2">
            {images.map((url, i) => (
              <div key={`${url}-${i}`} className="flex max-w-full items-center gap-3 overflow-hidden rounded-2xl border border-line p-2">
                <Image src={url} alt={`Product picture ${i + 1}`} width={64} height={64}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover" unoptimized={url.startsWith("http")} />
                <span className="min-w-0 flex-1 truncate text-xs text-muted">{url.split("/").pop()}</span>
                {i === 0 ? <span className="shrink-0 rounded-full bg-sel px-2 py-0.5 text-[10px] font-bold text-accent">MAIN</span> : null}
                <button type="button" aria-label={`Remove picture ${i + 1}`}
                  onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:border-accent2 hover:text-accent2">
                  <X size={16} aria-hidden />
                </button>
              </div>
            ))}
          </div>
        ) : null}
        <div className="flex gap-2">
          <input
            id="imageUrl"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="input flex-1"
            placeholder="Paste image URL, or upload below"
          />
          <button type="button" className="btn btn-ghost btn-sm shrink-0"
            onClick={() => { const u = imageUrl.trim(); if (u) { setImages((prev) => [...prev, u]); setImageUrl(""); } }}>
            Add URL
          </button>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-3">
          <label className="btn btn-ghost btn-sm cursor-pointer">
            {uploading ? "Uploading…" : images.length ? "Upload another picture" : "Upload picture"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadPicture(file);
                e.target.value = "";
              }}
            />
          </label>
          {uploadError ? <p className="text-sm font-medium text-red-700">{uploadError}</p> : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="color">Hoodie colour (hero swatch)</label>
            <input id="color" name="color" type="color" defaultValue={initial.color} className="input h-12" />
          </div>
          <input type="hidden" name="bgColor" value={initial.bgColor} />
        </div>

        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 sm:gap-6">
          <label className="inline-flex cursor-pointer items-center gap-2.5 font-medium">
            <input type="checkbox" name="active" defaultChecked={initial.active} className="h-5 w-5 accent-[#5b5bf0]" />
            Live in store
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2.5 font-medium">
            <input type="checkbox" name="featured" defaultChecked={initial.featured} className="h-5 w-5 accent-[#5b5bf0]" />
            Featured on home page
          </label>
        </div>

      </div>

      <div className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Sizes, colours &amp; stock</h2>
          <span className="rounded-full bg-sel px-2.5 py-1 text-xs font-bold text-accent">
            {totalStock} total
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">
          Each row is one buyable variant. Stock is counted per size and colour.
        </p>

        <div className="mt-5 space-y-3">
          {variants.map((variant, index) => (
            <div key={variant.id ?? index} className="rounded-2xl border border-line p-3 sm:p-3.5">
              <div className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-end gap-2 sm:grid-cols-[76px_1fr_auto] sm:gap-2.5">
                <div>
                  <label className="label !mt-0" htmlFor={`size-${index}`}>Size</label>
                  <select
                    id={`size-${index}`}
                    value={variant.size}
                    onChange={(e) => updateVariant(index, { size: e.target.value })}
                    className="input"
                  >
                    {SIZES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label !mt-0" htmlFor={`color-${index}`}>Colour</label>
                  <input
                    id={`color-${index}`}
                    value={variant.color}
                    onChange={(e) => updateVariant(index, { color: e.target.value })}
                    className="input"
                  />
                </div>
                <button
                  type="button"
                  className="grid h-11 w-10 place-items-center rounded-xl sm:w-11 border border-line text-muted transition hover:border-accent2 hover:text-accent2"
                  onClick={() => setVariants((prev) => prev.filter((_, i) => i !== index))}
                  aria-label={`Remove variant ${variant.color} ${variant.size}`}
                >
                  <Trash2 size={17} className="h-4 w-4 sm:h-[17px] sm:w-[17px]" aria-hidden />
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-[72px_minmax(0,1fr)] gap-2 sm:grid-cols-[92px_140px] sm:gap-2.5">
                <div>
                  <label className="label !mt-0" htmlFor={`stock-${index}`}>Stock</label>
                  <input
                    id={`stock-${index}`}
                    type="number"
                    min={0}
                    value={variant.stock}
                    onChange={(e) => updateVariant(index, { stock: Number(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label !mt-0" htmlFor={`po-${index}`}>Price override <span className="font-normal text-muted">(optional)</span></label>
                  <input
                    id={`po-${index}`}
                    type="number"
                    min={1}
                    value={variant.priceOverride ?? ""}
                    placeholder="—"
                    onChange={(e) =>
                      updateVariant(index, {
                        priceOverride: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="input"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" className="btn btn-ghost btn-sm" onClick={addVariant}>
            <Plus size={16} className="h-[15px] w-[15px] sm:h-4 sm:w-4" aria-hidden /> Add variant
          </button>
        </div>

        {state.error ? (
          <p className="mt-5 rounded-2xl bg-red-50 p-4 font-medium text-red-800" role="alert">
            {state.error}
          </p>
        ) : null}

        <button type="submit" className="btn btn-ac mt-6 w-full" disabled={pending}>
          <Save size={17} className="h-4 w-4 sm:h-[17px] sm:w-[17px]" aria-hidden />
          {pending ? "Saving…" : product ? "Save changes" : "Create product"}
        </button>
        <Link href="/madminh/products" className="btn btn-ghost mt-2.5 w-full">
          Cancel
        </Link>

        {product ? (
          <button
            type="submit"
            formAction={deleteProduct.bind(null, product.id)}
            formNoValidate
            className="mt-6 w-full text-sm font-semibold text-red-700 hover:underline"
            onClick={(e) => {
              if (!window.confirm(`Delete "${product.name}" permanently?`)) e.preventDefault();
            }}
          >
            Delete this product
          </button>
        ) : null}
      </div>
    </form>
  );
}
