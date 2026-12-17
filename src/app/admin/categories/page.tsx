"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";

type Category = { id: string; name: string; slug: string; description: string; image: string | null; parentId: string | null; isActive: boolean; parent: { name: string } | null; _count: { products: number } };

export default function AdminCategoriesPage() {
  const { toast } = useStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", description: "", image: "", parentId: "", isActive: true });

  function load() { fetch("/api/admin/categories", { cache: "no-store" }).then((r) => r.json()).then((d) => setCategories(d.categories ?? [])).catch(() => {}); }
  useEffect(load, []);

  function edit(c: Category) { setEditing(c.id); setForm({ name: c.name, slug: c.slug, description: c.description, image: c.image || "", parentId: c.parentId || "", isActive: c.isActive }); }
  function reset() { setEditing(null); setForm({ name: "", slug: "", description: "", image: "", parentId: "", isActive: true }); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(editing ? `/api/admin/categories/${editing}` : "/api/admin/categories", {
      method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) toast(d.error || "Could not save", "error"); else { toast(editing ? "Category updated" : "Category created"); reset(); load(); }
  }
  async function remove(c: Category) { if (!confirm(`Deactivate ${c.name}?`)) return; await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" }); toast("Category deactivated", "info"); load(); }

  return (
    <div>
      <div className="mb-8"><p className="eyebrow">Taxonomy</p><h1 className="display mt-2 text-4xl sm:text-5xl">Categories</h1></div>
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-6">
          <h2 className="display text-2xl">{editing ? "Edit category" : "New category"}</h2>
          <div><label className="label">Name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" /></div>
          <div><label className="label">Slug</label><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="field" /></div>
          <div><label className="label">Description</label><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field" /></div>
          <div><label className="label">Parent</label><select value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })} className="field"><option value="">— Root —</option>{categories.filter((c) => !c.parentId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="label">Image path</label><input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="field" placeholder="/images/categories/women.webp" /></div>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-clay" /> Active</label>
          <div className="flex gap-2"><button className="btn-primary flex-1"><Plus className="h-4 w-4" /> {editing ? "Update" : "Create"}</button>{editing && <button type="button" onClick={reset} className="btn-outline">Cancel</button>}</div>
        </form>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line text-[10px] uppercase tracking-wider text-muted"><tr><th className="p-4">Name</th><th>Parent</th><th className="text-right">Products</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-line">
                {categories.map((c) => (
                  <tr key={c.id} className={!c.isActive ? "opacity-50" : ""}>
                    <td className="p-4"><p className="font-medium">{c.parentId && <span className="text-muted">↳ </span>}{c.name}</p><p className="text-[10px] text-muted">{c.slug}</p></td>
                    <td className="p-4 text-muted">{c.parent?.name || "—"}</td>
                    <td className="p-4 text-right">{c._count.products}</td>
                    <td className="p-4"><span className={`chip !py-1 text-[9px] ${c.isActive ? "border-sage text-sage" : "border-line"}`}>{c.isActive ? "Active" : "Hidden"}</span></td>
                    <td className="p-4"><div className="flex justify-end gap-3"><button onClick={() => edit(c)} className="text-muted hover:text-clay"><Pencil className="h-4 w-4" /></button><button onClick={() => remove(c)} className="text-muted hover:text-clay"><Trash2 className="h-4 w-4" /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
