"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";

type Product = {
  id: string; name: string; slug: string; price: number; stock: number; isActive: boolean; featured: boolean; image: string | null;
  category: { name: string } | null; variants: { id: string }[];
};

export default function AdminProductsPage() {
  const { money, toast } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(true);

  function load() {
    setBusy(true);
    fetch(`/api/admin/products?q=${encodeURIComponent(q)}`, { cache: "no-store" }).then((r) => r.json()).then((d) => setProducts(d.products ?? [])).finally(() => setBusy(false));
  }
  useEffect(load, [q]);

  async function toggleFeatured(p: Product) {
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ featured: !p.featured }) });
    if (res.ok) { toast(p.featured ? "Removed from the edit" : "Added to the edit"); load(); }
  }
  async function remove(p: Product) {
    if (!confirm(`Deactivate "${p.name}"?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    if (res.ok) { toast("Product deactivated", "info"); load(); }
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Catalogue</p><h1 className="display mt-2 text-4xl sm:text-5xl">Products</h1></div>
        <Link href="/admin/products/new" className="btn-primary !px-5 !py-3"><Plus className="h-4 w-4" /> Add product</Link>
      </div>
      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line p-4">
          <Search className="h-4 w-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full bg-transparent text-sm outline-none" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line text-[10px] uppercase tracking-wider text-muted">
              <tr><th className="p-4">Product</th><th>Category</th><th className="text-right">Price</th><th className="text-right">Stock</th><th>Status</th><th className="text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id} className={!p.isActive ? "opacity-50" : ""}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-10 shrink-0 overflow-hidden bg-paper">{p.image && <img src={p.image} alt="" className="h-full w-full object-cover" />}</div>
                      <div><p className="font-medium">{p.name}</p><p className="text-[10px] text-muted">{p.slug}</p></div>
                    </div>
                  </td>
                  <td className="p-4 text-muted">{p.category?.name || "—"}</td>
                  <td className="p-4 text-right font-semibold">{money(p.price)}</td>
                  <td className={`p-4 text-right ${p.stock < 5 ? "text-clay" : ""}`}>{p.stock}</td>
                  <td className="p-4"><div className="flex flex-wrap gap-1"><span className={`chip !py-1 text-[9px] ${p.isActive ? "border-sage text-sage" : "border-line text-muted"}`}>{p.isActive ? "Active" : "Hidden"}</span>{p.featured && <span className="chip !py-1 text-[9px] border-gold text-gold">Featured</span>}</div></td>
                  <td className="p-4">
                    <div className="flex justify-end gap-3">
                      <button onClick={() => toggleFeatured(p)} title="Toggle featured" className={`text-[10px] font-semibold uppercase tracking-wider ${p.featured ? "text-gold" : "text-muted"} hover:text-clay`}>Feature</button>
                      <Link href={`/admin/products/${p.id}`} title="Edit" className="text-muted hover:text-clay"><Pencil className="h-4 w-4" /></Link>
                      <button onClick={() => remove(p)} title="Deactivate" className="text-muted hover:text-clay"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!busy && products.length === 0 && <p className="py-12 text-center text-xs text-muted">No products found.</p>}
          {busy && <p className="py-12 text-center text-xs text-muted">Loading…</p>}
        </div>
      </div>
    </div>
  );
}
