"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, X } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";

export default function CartPage() {
  const { lines, itemCount, subtotal, shipping, money, updateLine, removeLine, refreshCart, toast } = useStore();
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState("");
  const [busy, setBusy] = useState(false);

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) toast(data.error || "That code didn't work", "error");
      else { setDiscount(data.discount); setCouponCode(data.code); localStorage.setItem("mehraya_coupon", data.code); toast(`${data.code} applied`); }
    } finally { setBusy(false); }
  }

  const total = Math.max(0, subtotal - discount + shipping);

  return (
    <div className="shell py-12 lg:py-20">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <p className="eyebrow">Your selection</p>
          <h1 className="display mt-3 text-5xl sm:text-6xl">Shopping <em className="text-clay">bag</em></h1>
        </div>
        <Link href="/shop" className="text-[11px] font-semibold uppercase tracking-[0.16em] hover:text-clay">Continue shopping</Link>
      </div>

      {lines.length === 0 ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center border border-line text-center">
          <ShoppingBag className="h-12 w-12 text-muted/40" strokeWidth={1} />
          <p className="display mt-6 text-3xl">Your bag is empty</p>
          <p className="mt-2 text-sm text-muted">Let's find something you'll love.</p>
          <Link href="/shop" className="btn-primary mt-8">Explore the collection <ArrowRight className="h-4 w-4" /></Link>
        </div>
      ) : (
        <div className="grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
          <div className="divide-y divide-line border-y border-line">
            {lines.map((line) => (
              <div key={line.id} className="flex gap-5 py-6 sm:gap-7">
                <Link href={`/shop/${line.product.slug}`} className="h-36 w-28 shrink-0 overflow-hidden bg-paper sm:h-44 sm:w-32">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={line.product.image ?? "/images/placeholder-model.svg"} alt={line.product.name} className="h-full w-full object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={`/shop/${line.product.slug}`} className="text-sm font-medium transition hover:text-clay">{line.product.name}</Link>
                      <p className="mt-1 text-xs text-muted">{line.variant ? `Size ${line.variant.size}${line.variant.color ? ` · ${line.variant.color}` : ""}` : "One size"}</p>
                    </div>
                    <button onClick={() => removeLine(line.id)} aria-label="Remove item" className="text-muted transition hover:text-clay"><X className="h-4 w-4" /></button>
                  </div>
                  <p className="mt-2 text-sm font-semibold">{money(line.price)}</p>
                  <div className="mt-auto flex items-center gap-4 pt-4">
                    <div className="flex items-center border border-line">
                      <button onClick={() => updateLine(line.id, line.quantity - 1)} className="px-3 py-2" aria-label="Decrease"><Minus className="h-3 w-3" /></button>
                      <span className="min-w-7 text-center text-xs">{line.quantity}</span>
                      <button onClick={() => updateLine(line.id, line.quantity + 1)} className="px-3 py-2" aria-label="Increase"><Plus className="h-3 w-3" /></button>
                    </div>
                    <span className="ml-auto text-sm font-semibold">{money(line.subtotal)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card p-6">
              <h2 className="display text-2xl">Order summary</h2>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted">Subtotal ({itemCount} items)</span><span>{money(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{shipping === 0 ? "Complimentary" : money(shipping)}</span></div>
                {discount > 0 && <div className="flex justify-between text-sage"><span>{couponCode}</span><span>-{money(discount)}</span></div>}
                <div className="divider my-4" />
                <div className="flex items-center justify-between text-base font-semibold"><span>Total</span><span className="display text-2xl">{money(total)}</span></div>
              </div>

              <form onSubmit={applyCoupon} className="mt-6 flex items-center border border-line">
                <Tag className="ml-3 h-4 w-4 text-muted" />
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Promo code" className="w-full bg-transparent px-3 py-3 text-xs outline-none" />
                <button type="submit" disabled={busy} className="px-4 text-[10px] font-bold uppercase tracking-wider text-clay">Apply</button>
              </form>
              <p className="mt-2 text-[10px] text-muted">Try WELCOME10, EID15 or MEHRAYA25</p>

              <Link href="/checkout" className="btn-primary mt-7 w-full">Proceed to checkout <ArrowRight className="h-4 w-4" /></Link>
              <button onClick={refreshCart} className="mt-3 w-full py-2 text-[10px] uppercase tracking-wider text-muted hover:text-clay">Refresh bag</button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
