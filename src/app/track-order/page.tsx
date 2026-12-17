"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search, Check } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { cn } from "@/lib/utils";

type Order = {
  orderNumber: string; status: string; email: string; totalPrice: number; createdAt: string;
  items: { productName: string; quantity: number }[];
  events: { id: string; note: string | null; status: string | null; createdAt: string }[];
  trackingNumber: string | null; courier: string | null;
};

const STEPS = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"];

export default function TrackOrderPage() {
  const { money } = useStore();
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const n = sp.get("number") || ""; const e = sp.get("email") || "";
    if (n && e) { setNumber(n); setEmail(e); lookup(n, e); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function lookup(n: string, e: string) {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/orders/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number: n, email: e }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "No order matched those details."); setOrder(null); }
      else setOrder(data.order);
    } finally { setBusy(false); }
  }

  const step = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="shell py-12 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Where is my order?</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">Track your <em className="text-clay">order</em></h1>
        <p className="mt-4 text-sm text-muted">Enter the order number and email from your confirmation to see its progress.</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); lookup(number, email); }} className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="ORD-XXXXXXXX" className="field" required />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="field" required />
        <button disabled={busy} className="btn-primary shrink-0"><Search className="h-4 w-4" /> {busy ? "Searching…" : "Track"}</button>
      </form>
      {error && <p className="mx-auto mt-4 max-w-2xl border border-clay/30 bg-clay/5 p-3 text-center text-xs text-clay">{error}</p>}

      {order && (
        <div className="mx-auto mt-12 max-w-3xl">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div><p className="eyebrow">Order</p><p className="display mt-1 text-3xl">{order.orderNumber}</p></div>
              <span className="chip border-clay text-clay">{order.status}</span>
            </div>
            <div className="mt-8 grid grid-cols-5 gap-2">
              {STEPS.map((s, i) => (
                <div key={s} className="text-center">
                  <div className={cn("mx-auto flex h-9 w-9 items-center justify-center rounded-full border text-xs", i <= step ? "border-clay bg-clay text-white" : "border-line text-muted")}>{i < step ? <Check className="h-4 w-4" /> : i + 1}</div>
                  <p className="mt-2 text-[9px] uppercase tracking-wider text-muted">{s}</p>
                </div>
              ))}
            </div>
            {order.trackingNumber && <p className="mt-6 border-t border-line pt-4 text-xs text-muted">{order.courier || "Courier"} · {order.trackingNumber}</p>}
            <div className="mt-6 divide-y divide-line border-t border-line">
              {order.events.slice().reverse().map((ev) => (
                <div key={ev.id} className="flex justify-between gap-4 py-3 text-xs"><span>{ev.note || ev.status}</span><span className="text-muted">{new Date(ev.createdAt).toLocaleString("en-GB")}</span></div>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted">Total: <strong className="text-ink dark:text-cream">{money(order.totalPrice)}</strong> · {order.items.reduce((s, i) => s + i.quantity, 0)} items</p>
          </div>
          <p className="mt-6 text-center text-xs text-muted">Need help? <Link href="/contact" className="text-clay hover:underline">Contact us</Link></p>
        </div>
      )}
    </div>
  );
}
