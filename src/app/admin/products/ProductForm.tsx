"use client";
import { useActionState, useRef, useState } from "react";
import { deleteProduct, saveProduct, type FormState } from "./actions";
import { shrinkPhoto } from "./shrinkPhoto";
import { uploadPhoto } from "./upload";

export type VariantValue = { id?: string; colour_name: string; colour_hex: string; stock: string; sku: string };
export type ImageValue = { id?: string; url: string; alt: string };
export type ProductFormValues = {
  id?: string;
  name: string;
  slug: string;
  price_pkr: string;
  compare_at_pkr: string;
  description: string;
  dimensions: string;
  material_notes: string;
  is_new: boolean;
  is_limited: boolean;
  is_active: boolean;
  category_ids: string[];
  variants: VariantValue[];
  images: ImageValue[];
  supplier_title: string;
  designer_reference: string;
  notes: string;
};

export const emptyProduct: ProductFormValues = {
  name: "",
  slug: "",
  price_pkr: "",
  compare_at_pkr: "",
  description: "",
  dimensions: "",
  material_notes: "",
  is_new: false,
  is_limited: false,
  is_active: true,
  category_ids: [],
  variants: [{ colour_name: "Standard", colour_hex: "", stock: "0", sku: "" }],
  images: [],
  supplier_title: "",
  designer_reference: "",
  notes: "",
};

const input = "w-full border border-hairline bg-ivory-deep px-3 py-2";
const label = "flex flex-col gap-1 text-sm";

export default function ProductForm({
  categories,
  initial,
}: {
  categories: { id: string; name_en: string }[];
  initial: ProductFormValues;
}) {
  const [v, setV] = useState<ProductFormValues>(initial);
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, {});
  const set = <K extends keyof ProductFormValues>(k: K, val: ProductFormValues[K]) => setV((s) => ({ ...s, [k]: val }));

  const setVariant = (i: number, patch: Partial<VariantValue>) =>
    set("variants", v.variants.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const setImage = (i: number, patch: Partial<ImageValue>) =>
    set("images", v.images.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  // Photo uploads: shrink in the browser, then save to Supabase Storage one at a time.
  const fileInput = useRef<HTMLInputElement>(null);
  const [upload, setUpload] = useState<{ done: number; total: number } | null>(null);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const addFiles = async (list: FileList | File[]) => {
    const files = Array.from(list).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!files.length) return;
    setUploadErrors([]);
    const folder = (v.slug || v.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    for (const [n, file] of files.entries()) {
      setUpload({ done: n, total: files.length });
      try {
        const small = await shrinkPhoto(file);
        const fd = new FormData();
        fd.append("file", small);
        fd.append("slug", folder);
        const res = await uploadPhoto(fd);
        if ("error" in res) throw new Error(`${file.name}: ${res.error}`);
        // Functional update: several uploads finish one after another.
        setV((s) => ({ ...s, images: [...s.images, { url: res.url, alt: s.name }] }));
      } catch (e) {
        setUploadErrors((errs) => [...errs, e instanceof Error ? e.message : `${file.name}: upload failed.`]);
      }
    }
    setUpload(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= v.images.length) return;
    const next = [...v.images];
    [next[i], next[j]] = [next[j], next[i]];
    set("images", next);
  };

  return (
    <>
      <form action={action} className="flex flex-col gap-8">
        <input type="hidden" name="payload" value={JSON.stringify(v)} />

        <section className="flex flex-col gap-4">
          <h2 className="text-xl">Basics</h2>
          <label className={label}>
            Name
            <input className={input} value={v.name} onChange={(e) => set("name", e.target.value)} required />
          </label>
          <label className={label}>
            Slug (the web address; leave empty to make it from the name)
            <input className={input} value={v.slug} onChange={(e) => set("slug", e.target.value)} placeholder="e.g. gucci-dynosis" />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className={label}>
              Price (PKR)
              <input className={input} inputMode="numeric" value={v.price_pkr} onChange={(e) => set("price_pkr", e.target.value)} required />
            </label>
            <label className={label}>
              Compare-at price (PKR, struck through)
              <input className={input} inputMode="numeric" value={v.compare_at_pkr} onChange={(e) => set("compare_at_pkr", e.target.value)} />
            </label>
          </div>
          <label className={label}>
            Description
            <textarea className={input} rows={3} value={v.description} onChange={(e) => set("description", e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className={label}>
              Dimensions
              <input className={input} value={v.dimensions} onChange={(e) => set("dimensions", e.target.value)} placeholder="e.g. 24 x 16 x 9 cm" />
            </label>
            <label className={label}>
              Material notes
              <input className={input} value={v.material_notes} onChange={(e) => set("material_notes", e.target.value)} />
            </label>
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={v.is_active} onChange={(e) => set("is_active", e.target.checked)} />
              Active (visible in the shop)
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={v.is_new} onChange={(e) => set("is_new", e.target.checked)} />
              New
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={v.is_limited} onChange={(e) => set("is_limited", e.target.checked)} />
              Limited
            </label>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl">Categories</h2>
          <div className="flex flex-wrap gap-4 text-sm">
            {categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={v.category_ids.includes(c.id)}
                  onChange={(e) =>
                    set("category_ids", e.target.checked ? [...v.category_ids, c.id] : v.category_ids.filter((x) => x !== c.id))
                  }
                />
                {c.name_en}
              </label>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl">Colours and stock</h2>
          <p className="text-sm opacity-70">One row per colour. Use &quot;Standard&quot; if the bag has no colour options. Stock 0 shows as sold out.</p>
          {v.variants.map((x, i) => (
            <div key={x.id ?? `new-${i}`} className="grid grid-cols-[1fr_7rem_5rem_1fr_auto] items-end gap-2">
              <label className={label}>
                {i === 0 && "Colour"}
                <input className={input} value={x.colour_name} onChange={(e) => setVariant(i, { colour_name: e.target.value })} />
              </label>
              <label className={label}>
                {i === 0 && "Hex"}
                <span className="flex items-center gap-1">
                  <span className="h-6 w-6 shrink-0 border border-hairline" style={{ background: /^#[0-9a-fA-F]{6}$/.test(x.colour_hex) ? x.colour_hex : "transparent" }} />
                  <input className={input} value={x.colour_hex} onChange={(e) => setVariant(i, { colour_hex: e.target.value })} placeholder="#B5683A" />
                </span>
              </label>
              <label className={label}>
                {i === 0 && "Stock"}
                <input className={input} inputMode="numeric" value={x.stock} onChange={(e) => setVariant(i, { stock: e.target.value })} />
              </label>
              <label className={label}>
                {i === 0 && "SKU (optional)"}
                <input className={input} value={x.sku} onChange={(e) => setVariant(i, { sku: e.target.value })} />
              </label>
              <button type="button" className="px-2 py-2 underline" onClick={() => set("variants", v.variants.filter((_, j) => j !== i))}>
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="self-start underline"
            onClick={() => set("variants", [...v.variants, { colour_name: "", colour_hex: "", stock: "0", sku: "" }])}
          >
            + Add colour
          </button>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl">Photos</h2>
          <p className="text-sm opacity-70">
            Upload from your phone or computer, or drag photos in. The first photo is the main one; use Up and Down to
            change the order. Photos are shrunk to 1600px before uploading. Remember to press Save.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void addFiles(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center gap-3 border border-dashed px-4 py-6 text-center text-sm ${
              dragging ? "border-burgundy bg-ivory-deep" : "border-hairline"
            }`}
          >
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              id="photo-upload"
              onChange={(e) => e.target.files && void addFiles(e.target.files)}
            />
            <label
              htmlFor="photo-upload"
              aria-disabled={!!upload}
              className={`cursor-pointer bg-burgundy px-5 py-2 font-semibold text-ivory ${upload ? "pointer-events-none opacity-60" : ""}`}
            >
              {upload ? `Uploading ${upload.done + 1} of ${upload.total}…` : "Upload photos"}
            </label>
            <span className="opacity-70">or drag photos here</span>
          </div>

          {uploadErrors.length > 0 && (
            <ul role="alert" className="flex flex-col gap-1 border border-burgundy px-3 py-2 text-sm">
              {uploadErrors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}

          {v.images.map((x, i) => (
            <div key={x.id ?? `new-${i}-${x.url}`} className="grid grid-cols-[64px_2fr_1fr_auto] items-center gap-2">
              {x.url ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin preview of any uploaded or pasted link
                <img src={x.url} alt="" className="h-20 w-16 bg-ivory-deep object-cover" />
              ) : (
                <span className="h-20 w-16 bg-ivory-deep" />
              )}
              <input className={input} value={x.url} onChange={(e) => setImage(i, { url: e.target.value })} placeholder="https://…" />
              <input className={input} value={x.alt} onChange={(e) => setImage(i, { alt: e.target.value })} placeholder="Describe the photo" />
              <span className="flex gap-2 text-sm">
                {i === 0 && <span className="opacity-60">Main</span>}
                <button type="button" className="underline" onClick={() => move(i, -1)}>Up</button>
                <button type="button" className="underline" onClick={() => move(i, 1)}>Down</button>
                <button type="button" className="underline" onClick={() => set("images", v.images.filter((_, j) => j !== i))}>Remove</button>
              </span>
            </div>
          ))}
          <button type="button" className="self-start underline" onClick={() => set("images", [...v.images, { url: "", alt: "" }])}>
            + Add photo link instead
          </button>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl">Internal notes</h2>
          <p className="text-sm opacity-70">Only you can see these. They are never sent to customers.</p>
          <div className="grid grid-cols-2 gap-4">
            <label className={label}>
              Supplier title
              <input className={input} value={v.supplier_title} onChange={(e) => set("supplier_title", e.target.value)} />
            </label>
            <label className={label}>
              Reference
              <input className={input} value={v.designer_reference} onChange={(e) => set("designer_reference", e.target.value)} />
            </label>
          </div>
          <label className={label}>
            Notes
            <textarea className={input} rows={2} value={v.notes} onChange={(e) => set("notes", e.target.value)} />
          </label>
        </section>

        {state.error && <p role="alert" className="border border-burgundy px-3 py-2">{state.error}</p>}
        <button type="submit" disabled={pending || !!upload} className="self-start bg-burgundy px-6 py-2 text-ivory disabled:opacity-60">
          {pending ? "Saving…" : v.id ? "Save changes" : "Add bag"}
        </button>
      </form>

      {v.id && (
        <form
          action={deleteProduct}
          className="mt-10 border-t border-hairline pt-6"
          onSubmit={(e) => {
            if (!confirm(`Delete "${v.name}" for good? This cannot be undone.`)) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={v.id} />
          <button type="submit" className="underline">Delete this bag</button>
        </form>
      )}
    </>
  );
}
