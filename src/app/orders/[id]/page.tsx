"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, CircleCheck, MapPin, Package, Truck } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { cn } from "@/lib/utils";

type Order = {
  id: string; orderNumber: string; status: string; paymentStatus: string; paymentMethod: string;
  totalPrice: number; shippingCost: number; discountAmount: number; email: string;
  shippingName: string; shippingLine1: string; shippingLine2: string; shippingCity: string;
  shippingState: string; shippingPostalCode: string; shippingCountry: string; shippingPhone: string;
  trackingNumber: string | null; courier: string | null; notes: string | null; createdAt: string;
  items: { id: string; productName: string; productPrice: number; quantity: number; variantSize: string | null; variantColor: string | null }[];
  events: { id: string; status: string | null; note: string | null; createdAt: string }[];
};

const STEPS = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { money } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [returnOpen, setReturnOpen] = useState(false);
  const [returnForm, setReturnForm] = useState({ reason: "", requestType: "return" });

  function load() {
    const token = new URLSearchParams(window.location.search).get("token") || "";
    fetch(`/api/orders/${id}${token ? `?token=${token}` : ""}`, { cache: "no-store" })
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "Order not found"); setOrder(d.order); })
      .catch((e) => setError(e.message));
  }
  useEffect(load, [id]);

  async function cancel() {
    if (!order || !confirm("Cancel this order? Stock will be restored.")) return;
    const res = await fetch(`/api/orders/${order.id}/cancel`, { method: "POST" });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) alert(d.error || "Could not cancel"); else load();
  }

  async function requestReturn(e: React.FormEvent) {
    e.preventDefault();
    const token = new URLSearchParams(window.location.search).get("token") || "";
    const res = await fetch(`/api/orders/${order!.id}/return`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...returnForm, token, items: order!.items.map((i) => i.productName) }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) alert(d.error || "Could not submit request"); else { setReturnOpen(false); load(); }
  }

  if (error) return <div className="shell py-24 text-center"><p className="display text-3xl">{error}</p><Link href="/orders" className="btn-outline mt-6">Back to orders</Link></div>;
  if (!order) return <div className="shell py-24 text-center text-sm text-muted">Loading order…</div>;

  const currentStep = order.status === "Cancelled" ? -1 : STEPS.indexOf(order.status);

  return (
    <div className="shell py-12 lg:py-20">
      <Link href="/orders" className="mb-8 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted hover:text-clay"><ArrowLeft className="h-4 w-4" /> All orders</Link>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Order details</p>
          <h1 className="display mt-3 text-5xl sm:text-6xl">{order.orderNumber}</h1>
          <p className="mt-2 text-xs text-muted">Placed {new Date(order.createdAt).toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}</p>
        </div>
        <span className={cn("chip", order.status === "Delivered" ? "border-sage text-sage" : order.status === "Cancelled" ? "border-clay text-clay" : "border-gold text-gold")}>{order.status}</span>
      </div>

      {/* Progress */}
      {currentStep >= 0 && (
        <div className="card mt-10 p-6 sm:p-8">
          <div className="grid grid-cols-5 gap-2">
            {STEPS.map((step, i) => (
              <div key={step} className="text-center">
                <div className={cn("mx-auto flex w-9 h-9 items-center justify-center rounded-full border text-xs", i <= currentStep ? "border-clay bg-clay text-white" : "border-line text-muted")}>
                  {i < currentStep ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <p className={cn("mt-2 text-[9px] uppercase tracking-wider", i <= currentStep ? "text-ink dark:text-cream" : "text-muted")}>{step}</p>
              </div>
            ))}
          </div>
          {order.trackingNumber && <p className="mt-6 border-t border-line pt-4 text-xs text-muted">Courier: <strong className="text-ink dark:text-cream">{order.courier || "—"}</strong> · Tracking: <strong className="text-ink dark:text-cream">{order.trackingNumber}</strong></p>}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 display text-2xl"><Package className="h-5 w-5 text-clay" /> Items</h2>
            <div className="mt-5 divide-y divide-line">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 py-4">
                  <div><p className="text-sm font-medium">{item.productName}</p><p className="mt-1 text-[11px] text-muted">{item.variantSize ? `Size ${item.variantSize}` : "One size"}{item.variantColor ? ` · ${item.variantColor}` : ""} · Qty {item.quantity}</p></div>
                  <span className="text-sm font-semibold">{money(item.productPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="flex items-center gap-2 display text-2xl"><Truck className="h-5 w-5 text-clay" /> Order history</h2>
            <div className="mt-5 space-y-4">
              {order.events.map((ev) => (
                <div key={ev.id} className="flex gap-4">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-sage" strokeWidth={1.5} />
                  <div><p className="text-xs font-medium">{ev.note || ev.status || "Update"}</p><p className="mt-0.5 text-[10px] text-muted">{new Date(ev.createdAt).toLocaleString("en-GB")}</p></div>
                </div>
              ))}
            </div>
          </div>

          {(order.status === "Pending" || order.status === "Confirmed" || order.status === "Processing") && (
            <button onClick={cancel} className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay hover:underline">Cancel this order</button>
          )}
          {order.status === "Delivered" && (
            <div className="card p-6">
              <button onClick={() => setReturnOpen(!returnOpen)} className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay hover:underline">Request a return or exchange</button>
              {returnOpen && (
                <form onSubmit={requestReturn} className="mt-5 space-y-4">
                  <select value={returnForm.requestType} onChange={(e) => setReturnForm({ ...returnForm, requestType: e.target.value })} className="field"><option value="return">Return for refund</option><option value="exchange">Exchange</option></select>
                  <textarea value={returnForm.reason} onChange={(e) => setReturnForm({ ...returnForm, reason: e.target.value })} rows={3} placeholder="Tell us why…" className="field" required />
                  <button className="btn-outline !py-3">Submit request</button>
                </form>
              )}
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="display text-2xl">Summary</h2>
            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{money(order.totalPrice - order.shippingCost + order.discountAmount)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{order.shippingCost === 0 ? "Complimentary" : money(order.shippingCost)}</span></div>
              {order.discountAmount > 0 && <div className="flex justify-between text-sage"><span>Discount</span><span>-{money(order.discountAmount)}</span></div>}
              <div className="divider my-3" />
              <div className="flex justify-between font-semibold"><span>Total</span><span className="display text-2xl">{money(order.totalPrice)}</span></div>
              <div className="flex justify-between pt-2 text-xs"><span className="text-muted">Payment</span><span className="capitalize">{order.paymentMethod.replace("_", " ")} · {order.paymentStatus}</span></div>
            </div>
          </div>
          <div className="card p-6">
            <h2 className="flex items-center gap-2 display text-2xl"><MapPin className="h-5 w-5 text-clay" /> Deliver to</h2>
            <p className="mt-4 text-xs leading-relaxed text-muted">{order.shippingName}<br />{order.shippingLine1}{order.shippingLine2 ? `, ${order.shippingLine2}` : ""}<br />{order.shippingCity} {order.shippingState} {order.shippingPostalCode}<br />{order.shippingCountry}<br />{order.shippingPhone}</p>
            <p className="mt-4 border-t border-line pt-3 text-[10px] text-muted">{order.email}</p>
          </div>
          <Link href="/contact" className="btn-outline w-full">Need help?</Link>
        </aside>
      </div>
    </div>
  );
}
