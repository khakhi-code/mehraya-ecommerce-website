"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";

type Coupon = { id: string; code: string; description: string; discountType: string; value: number; minOrderAmount: number; maxDiscountAmount: number | null; usageLimit: number | null; timesUsed: number; isActive: boolean };

const blank = { code: "", description: "", discountType: "percent", value: "", minOrderAmount: "0", maxDiscountAmount: "", usageLimit: "", isActive: true };

export default function AdminCouponsPage() {
  const { toast } = useStore();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState({ ...blank });

  function load() { fetch("/api/admin/coupons", { cache: "no-store" }).then((r) => r.json()).then((d) => setCoupons(d.coupons ?? [])).catch(() => {}); }
  useEffect(load, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) toast(d.error || "Could not create coupon", "error"); else { toast("Coupon created"); setForm({ ...blank }); load(); }
  }
  async function toggle(c: Coupon) { await fetch(`/api/admin/coupons/${c.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !c.isActive }) }); load(); }
  async function remove(c: Coupon) { if (!confirm(`Delete ${c.code}?`)) return; await fetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" }); toast("Coupon deleted", "info"); load(); }

  return (
    <div>
      <div className="mb-8"><p className="eyebrow">Promotions</p><h1 className="display mt-2 text-4xl sm:text-5xl">Coupons</h1></div>
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-6">
          <h2 className="display text-2xl">New coupon</h2>
          <div><label className="label">Code</label><input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="field" placeholder="WELCOME10" /></div>
          <div><label className="label">Description</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Type</label><select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="field"><option value="percent">Percent %</option><option value="fixed">Fixed $</option></select></div>
            <div><label className="label">Value</label><input required type="number" step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="field" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Min order</label><input type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="field" /></div>
            <div><label className="label">Max discount</label><input type="number" value={form.maxDiscountAmount} onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })} className="field" /></div>
          </div>
          <div><label className="label">Usage limit</label><input type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className="field" /></div>
          <button className="btn-primary w-full"><Plus className="h-4 w-4" /> Create coupon</button>
        </form>
        <div className="card overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line text-[10px] uppercase tracking-wider text-muted"><tr><th className="p-4">Code</th><th>Discount</th><th className="text-right">Uses</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-line">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="p-4"><p className="font-semibold">{c.code}</p><p className="text-[10px] text-muted">{c.description}</p></td>
                  <td className="p-4">{c.discountType === "percent" ? `${c.value}%` : `$${c.value}`}{c.maxDiscountAmount ? ` (max $${c.maxDiscountAmount})` : ""}</td>
                  <td className="p-4 text-right">{c.timesUsed}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                  <td className="p-4"><button onClick={() => toggle(c)} className={`chip !py-1 text-[9px] ${c.isActive ? "border-sage text-sage" : "border-line text-muted"}`}>{c.isActive ? "Active" : "Paused"}</button></td>
                  <td className="p-4 text-right"><button onClick={() => remove(c)} className="text-muted hover:text-clay"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {coupons.length === 0 && <p className="py-12 text-center text-xs text-muted">No coupons yet.</p>}
        </div>
      </div>
    </div>
  );
}
