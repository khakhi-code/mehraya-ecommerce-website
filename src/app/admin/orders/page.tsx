"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { ORDER_STATUSES } from "@/lib/constants";

type Order = {
  id: string; orderNumber: string; email: string; shippingName: string; status: string; paymentStatus: string;
  paymentMethod: string; totalPrice: number; trackingNumber: string | null; createdAt: string;
  items: { id: string }[];
};

export default function AdminOrdersPage() {
  const { toast } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [detail, setDetail] = useState<Order | null>(null);
  const [tracking, setTracking] = useState("");

  function load() { fetch(`/api/admin/orders?status=${status}&q=${encodeURIComponent(q)}`, { cache: "no-store" }).then((r) => r.json()).then((d) => setOrders(d.orders ?? [])).catch(() => {}); }
  useEffect(load, [status, q]);

  async function update(o: Order, data: Record<string, string>) {
    const res = await fetch(`/api/admin/orders/${o.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) { toast("Order updated"); setDetail(null); load(); } else toast("Could not update order", "error");
  }

  return (
    <div>
      <div className="mb-8"><p className="eyebrow">Fulfilment</p><h1 className="display mt-2 text-4xl sm:text-5xl">Orders</h1></div>
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <div className="flex flex-1 items-center gap-2"><Search className="h-4 w-4 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order number, email or name…" className="w-full bg-transparent text-sm outline-none" /></div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-line bg-transparent px-3 py-2 text-xs outline-none"><option value="all">All statuses</option>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line text-[10px] uppercase tracking-wider text-muted"><tr><th className="p-4">Order</th><th>Customer</th><th>Date</th><th className="text-right">Total</th><th>Status</th><th>Payment</th><th className="text-right">Manage</th></tr></thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-4 font-medium"><Link href={`/orders/${o.id}`} className="hover:text-clay">{o.orderNumber}</Link></td>
                  <td className="p-4"><p>{o.shippingName}</p><p className="text-[10px] text-muted">{o.email}</p></td>
                  <td className="p-4 text-muted">{new Date(o.createdAt).toLocaleDateString("en-GB")}</td>
                  <td className="p-4 text-right font-semibold">${o.totalPrice.toFixed(2)}</td>
                  <td className="p-4"><span className="chip !py-1 text-[9px]">{o.status}</span></td>
                  <td className="p-4"><span className="chip !py-1 text-[9px]">{o.paymentStatus}</span></td>
                  <td className="p-4 text-right"><button onClick={() => { setDetail(o); setTracking(o.trackingNumber || ""); }} className="font-semibold uppercase tracking-wider text-clay hover:underline">Update</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p className="py-12 text-center text-xs text-muted">No orders found.</p>}
        </div>
      </div>

      {detail && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm" onClick={() => setDetail(null)}>
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="display text-3xl">{detail.orderNumber}</h2>
            <p className="mt-2 text-xs text-muted">{detail.shippingName} · ${detail.totalPrice.toFixed(2)} · {detail.paymentMethod}</p>
            <div className="mt-6 space-y-4">
              <div><label className="label">Fulfilment status</label><select value={detail.status} onChange={(e) => setDetail({ ...detail, status: e.target.value })} className="field">{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="label">Payment status</label><select value={detail.paymentStatus} onChange={(e) => setDetail({ ...detail, paymentStatus: e.target.value })} className="field">{["Pending", "Paid", "Failed", "Cancelled", "Refunded"].map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="label">Tracking number</label><input value={tracking} onChange={(e) => setTracking(e.target.value)} className="field" /></div>
            </div>
            <div className="mt-7 flex gap-2"><button onClick={() => update(detail, { status: detail.status, paymentStatus: detail.paymentStatus, trackingNumber: tracking })} className="btn-primary flex-1">Save changes</button><button onClick={() => setDetail(null)} className="btn-outline">Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
