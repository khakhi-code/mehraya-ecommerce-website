"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { SIZES } from "@/lib/constants";

type Category = { id: string; name: string; parentId: string | null };

export function ProductForm({ id }: { id?: string }) {
  const router = useRouter();
  const { toast } = useStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "", slug: "", description: "", shortDescription: "", price: "", compareAtPrice: "",
    stock: "20", image: "", fabric: "", material: "", fit: "", careInstructions: "",
    categoryId: "", featured: false, newArrival: false, isActive: true, sizes: [...SIZES] as string[],
  });

  useEffect(() => {
    fetch("/api/admin/categories", { cache: "no-store" }).then((r) => r.json()).then((d) => setCategories(d.categories ?? [])).catch(() => {});
    if (id) {
      fetch("/api/admin/products", { cache: "no-store" }).then((r) => r.json()).then((d) => {
        const p = (d.products ?? []).find((x: { id: string }) => x.id === id);
        if (p) setForm({
          name: p.name, slug: p.slug, description: p.description, shortDescription: p.shortDescription,
          price: String(p.price), compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
          stock: String(p.stock), image: p.image || "", fabric: p.fabric || "", material: p.material || "",
          fit: p.fit || "", careInstructions: p.careInstructions || "", categoryId: p.categoryId || "",
          featured: p.featured, newArrival: p.newArrival, isActive: p.isActive, sizes: p.variants?.map((v: { size: string }) => v.size) ?? [],
        });
      }).catch(() => {});
    }
  }, [id]);

  const set = (k: string, v: string | boolean | string[]) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const res = await fetch(id ? `/api/admin/products/${id}` : "/api/admin/products", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { toast(data.error || "Could not save product", "error"); return; }
      toast(id ? "Product updated" : "Product created");
      router.push("/admin/products");
    } finally { setBusy(false); }
  }

  return (
    <div>
      <Link href="/admin/products" className="mb-6 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-muted hover:text-clay"><ArrowLeft className="h-4 w-4" /> Products</Link>
      <p className="eyebrow">{id ? "Edit" : "New"}</p>
      <h1 className="display mt-2 text-4xl sm:text-5xl">{id ? "Edit product" : "Add a product"}</h1>
      <form onSubmit={submit} className="mt-10 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="card space-y-5 p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label className="label">Name</label><input required value={form.name} onChange={(e) => set("name", e.target.value)} className="field" /></div>
            <div><label className="label">Slug</label><input value={form.slug} onChange={(e) => set("slug", e.target.value)} className="field" placeholder="auto-from-name" /></div>
          </div>
          <div><label className="label">Short description</label><input value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} className="field" /></div>
          <div><label className="label">Full description</label><textarea rows={5} value={form.description} onChange={(e) => set("description", e.target.value)} className="field" /></div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div><label className="label">Price (USD)</label><input type="number" step="0.01" required value={form.price} onChange={(e) => set("price", e.target.value)} className="field" /></div>
            <div><label className="label">Compare at</label><input type="number" step="0.01" value={form.compareAtPrice} onChange={(e) => set("compareAtPrice", e.target.value)} className="field" /></div>
            <div><label className="label">Total stock</label><input type="number" value={form.stock} onChange={(e) => set("stock", e.target.value)} className="field" /></div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label className="label">Fabric</label><input value={form.fabric} onChange={(e) => set("fabric", e.target.value)} className="field" /></div>
            <div><label className="label">Material</label><input value={form.material} onChange={(e) => set("material", e.target.value)} className="field" /></div>
            <div><label className="label">Fit</label><input value={form.fit} onChange={(e) => set("fit", e.target.value)} className="field" /></div>
            <div><label className="label">Care instructions</label><input value={form.careInstructions} onChange={(e) => set("careInstructions", e.target.value)} className="field" /></div>
          </div>
          <div><label className="label">Image path</label><input value={form.image} onChange={(e) => set("image", e.target.value)} className="field" placeholder="/images/products/name.webp" /></div>
          {form.image && <div className="h-40 w-32 overflow-hidden bg-paper"><img src={form.image} alt="Preview" className="h-full w-full object-cover" /></div>}
        </div>

        <aside className="card h-fit space-y-6 p-6">
          <div><label className="label">Category</label><select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="field"><option value="">— None —</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.parentId ? "↳ " : ""}{c.name}</option>)}</select></div>
          <div><label className="label">Sizes</label><div className="flex flex-wrap gap-2">{SIZES.map((s) => <button type="button" key={s} onClick={() => set("sizes", form.sizes.includes(s) ? form.sizes.filter((x) => x !== s) : [...form.sizes, s])} className={`flex h-9 w-9 items-center justify-center border text-[10px] font-semibold ${form.sizes.includes(s) ? "border-ink bg-ink text-cream" : "border-line text-muted"}`}>{s}</button>)}</div></div>
          <div className="space-y-3 border-t border-line pt-5">
            {[{ key: "featured", label: "Featured in the edit" }, { key: "newArrival", label: "New arrival" }, { key: "isActive", label: "Active / visible" }].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={Boolean(form[key as keyof typeof form])} onChange={(e) => set(key, e.target.checked)} className="accent-clay" /> {label}</label>
            ))}
          </div>
          <button disabled={busy} className="btn-primary w-full"><Save className="h-4 w-4" /> {busy ? "Saving…" : "Save product"}</button>
        </aside>
      </form>
    </div>
  );
}
