"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Package } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useStore } from "@/components/providers/store-provider";
import { cn } from "@/lib/utils";

type Order = {
  id: string; orderNumber: string; status: string; paymentStatus: string; paymentMethod: string;
  totalPrice: number; shippingCost: number; discountAmount: number; createdAt: string;
  items: { id: string; productName: string; quantity: number; productPrice: number }[];
};

export default function OrdersPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { money } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("all");
  const [busy, setBusy] = useState(true);

  useEffect(() => { if (!loading && !user) router.push("/login?next=/orders"); }, [loading, user, router]);
  useEffect(() => {
    if (!user) return;
    setBusy(true);
    fetch(`/api/orders?status=${status}`, { cache: "no-store" }).then((r) => r.json()).then((d) => setOrders(d.orders ?? [])).finally(() => setBusy(false));
  }, [user, status]);

  if (loading || !user) return <div className="shell py-24 text-center text-sm text-muted">Loading your orders…</div>;

  return (
    <div className="shell py-12 lg:py-20">
      <p className="eyebrow">Your journey with us</p>
      <h1 className="display mt-3 text-5xl sm:text-6xl">Your <em className="text-clay">orders</em></h1>

      <div className="mt-10 flex flex-wrap gap-2 border-b border-line pb-4">
        {["all", "Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"].map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={cn("chip", status === s ? "border-ink bg-ink text-cream dark:border-cream dark:bg-cream dark:text-ink" : "hover:border-clay hover:text-clay")}>
            {s === "all" ? "All orders" : s}
          </button>
        ))}
      </div>

      {busy ? <div className="mt-10 space-y-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-32" />)}</div>
        : orders.length === 0 ? (
          <div className="mt-10 flex min-h-[350px] flex-col items-center justify-center border border-line text-center">
            <Package className="h-12 w-12 text-muted/40" strokeWidth={1} />
            <p className="display mt-6 text-3xl">No orders here yet</p>
            <p className="mt-2 text-sm text-muted">When you place an order, you'll find it here.</p>
            <Link href="/shop" className="btn-primary mt-8">Start shopping</Link>
          </div>
        ) : (
          <div className="mt-10 space-y-4">
            {orders.map((o) => (
              <Link key={o.id} href={`/orders/${o.id}`} className="card group block p-5 transition hover:border-clay sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-sm font-semibold">{o.orderNumber}</p>
                      <span className={cn("chip !py-1 text-[9px]", o.status === "Delivered" ? "border-sage text-sage" : o.status === "Cancelled" ? "border-clay text-clay" : "border-gold text-gold")}>{o.status}</span>
                      <span className="text-[10px] uppercase tracking-wider text-muted">Payment: {o.paymentStatus}</span>
                    </div>
                    <p className="mt-2 text-xs text-muted">Placed {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · {o.items.reduce((s, i) => s + i.quantity, 0)} items</p>
                    <p className="mt-2 truncate text-xs text-muted">{o.items.map((i) => `${i.productName} ×${i.quantity}`).join(" · ")}</p>
                  </div>
                  <div className="flex items-center gap-5">
                    <span className="display text-2xl">{money(o.totalPrice)}</span>
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}
