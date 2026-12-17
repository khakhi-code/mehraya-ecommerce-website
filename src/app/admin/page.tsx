"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Boxes, CircleDollarSign, ClipboardList, PackageCheck, Star, TriangleAlert } from "lucide-react";

type Stats = {
  orders: number; products: number; pending: number; lowStock: number; reviews: number;
  revenueDay: number; revenueWeek: number; revenueMonth: number;
  recent: { id: string; orderNumber: string; email: string; totalPrice: number; status: string; paymentStatus: string; createdAt: string }[];
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => { fetch("/api/admin/stats", { cache: "no-store" }).then((r) => r.json()).then(setStats).catch(() => {}); }, []);

  const cards = stats ? [
    { label: "Orders", value: stats.orders, sub: `${stats.pending} awaiting confirmation`, icon: ClipboardList, href: "/admin/orders" },
    { label: "Revenue (30d)", value: `$${stats.revenueMonth.toFixed(0)}`, sub: `$${stats.revenueWeek.toFixed(0)} this week`, icon: CircleDollarSign, href: "/admin/orders" },
    { label: "Active products", value: stats.products, sub: `${stats.lowStock} low on stock`, icon: PackageCheck, href: "/admin/products" },
    { label: "Reviews to moderate", value: stats.reviews, sub: "Awaiting approval", icon: Star, href: "/admin/reviews" },
  ] : [];

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Overview</p><h1 className="display mt-2 text-4xl sm:text-5xl">Dashboard</h1></div>
        <Link href="/admin/products" className="btn-primary !px-5 !py-3">Add a product <ArrowUpRight className="h-4 w-4" /></Link>
      </div>

      {!stats ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-32" />)}</div> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ label, value, sub, icon: Icon, href }) => (
              <Link key={label} href={href} className="card group p-5 transition hover:border-clay">
                <div className="flex items-start justify-between"><Icon className="h-5 w-5 text-clay" strokeWidth={1.4} /><ArrowUpRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></div>
                <p className="display mt-5 text-3xl">{value}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em]">{label}</p>
                <p className="mt-1 text-[10px] text-muted">{sub}</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <div className="card p-6">
              <h2 className="display text-2xl">Recent orders</h2>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-line text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2.5">Order</th><th>Customer</th><th className="text-right">Total</th><th>Status</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {stats.recent.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 font-medium"><Link href={`/orders/${o.id}`} className="hover:text-clay">{o.orderNumber}</Link></td>
                        <td className="py-3 text-muted">{o.email}</td>
                        <td className="py-3 text-right font-semibold">${o.totalPrice.toFixed(2)}</td>
                        <td className="py-3"><span className="chip !py-1 text-[9px]">{o.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {stats.recent.length === 0 && <p className="py-8 text-center text-xs text-muted">No orders yet.</p>}
              </div>
            </div>
            <div className="card p-6">
              <h2 className="display text-2xl">At a glance</h2>
              <div className="mt-6 space-y-5">
                <div className="flex items-center justify-between border-b border-line pb-4"><span className="text-xs text-muted">Today's revenue</span><span className="display text-2xl">${stats.revenueDay.toFixed(2)}</span></div>
                <div className="flex items-center justify-between border-b border-line pb-4"><span className="text-xs text-muted">This week</span><span className="display text-2xl">${stats.revenueWeek.toFixed(2)}</span></div>
                <div className="flex items-center justify-between border-b border-line pb-4"><span className="text-xs text-muted">Low stock items</span><span className="display text-2xl">{stats.lowStock}</span></div>
                <Link href="/admin/settings" className="flex items-center gap-2 text-xs font-semibold text-clay hover:underline">Store settings <ArrowUpRight className="h-3.5 w-3.5" /></Link>
              </div>
              {stats.lowStock > 0 && <p className="mt-6 flex items-start gap-2 border border-gold/30 bg-gold/5 p-3 text-[10px] leading-relaxed text-muted"><TriangleAlert className="h-4 w-4 shrink-0 text-gold" /> Some pieces are running low. Restock them from the product editor.</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
