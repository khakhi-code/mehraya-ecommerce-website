"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";

export function CartDrawer() {
  const { cartOpen, setCartOpen, lines, itemCount, subtotal, money, updateLine, removeLine, cartLoading } = useStore();
  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-ink/50 backdrop-blur-sm" onMouseDown={() => setCartOpen(false)}>
      <aside
        className="animate-slide-in absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-[var(--bg)] shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <p className="eyebrow">Your selection</p>
            <h2 className="display mt-1 text-3xl">Shopping Bag <span className="text-base text-muted">({itemCount})</span></h2>
          </div>
          <button onClick={() => setCartOpen(false)} aria-label="Close bag" className="p-2 transition hover:text-clay"><X className="h-5 w-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-muted/40" strokeWidth={1} />
              <p className="display mt-5 text-2xl">Your bag is waiting</p>
              <p className="mt-2 max-w-xs text-sm text-muted">Pieces you love will live here until you are ready.</p>
              <button onClick={() => setCartOpen(false)} className="btn-primary mt-7">
                <Link href="/shop">Explore the collection</Link>
              </button>
            </div>
          ) : (
            <div className={cartLoading ? "opacity-60" : ""}>
              {lines.map((line) => (
                <div key={line.id} className="flex gap-4 border-b border-line py-5">
                  <Link href={`/shop/${line.product.slug}`} onClick={() => setCartOpen(false)} className="h-28 shrink-0 overflow-hidden bg-paper" style={{ width: 84 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={line.product.image ?? "/images/placeholder-model.svg"} alt={line.product.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link href={`/shop/${line.product.slug}`} onClick={() => setCartOpen(false)} className="text-sm font-medium leading-snug hover:text-clay">
                          {line.product.name}
                        </Link>
                        {line.variant && <p className="mt-1 text-[11px] text-muted">Size {line.variant.size}{line.variant.color ? ` · ${line.variant.color}` : ""}</p>}
                      </div>
                      <button onClick={() => removeLine(line.id)} aria-label="Remove" className="text-muted transition hover:text-clay"><X className="h-4 w-4" /></button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-line">
                        <button onClick={() => updateLine(line.id, line.quantity - 1)} className="px-2.5 py-1.5" aria-label="Decrease"><Minus className="h-3 w-3" /></button>
                        <span className="min-w-6 text-center text-xs">{line.quantity}</span>
                        <button onClick={() => updateLine(line.id, line.quantity + 1)} className="px-2.5 py-1.5" aria-label="Increase"><Plus className="h-3 w-3" /></button>
                      </div>
                      <span className="text-sm font-semibold">{money(line.subtotal)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-line px-6 py-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-semibold">{money(subtotal)}</span>
            </div>
            <p className="mb-5 text-[11px] text-muted">Shipping and taxes calculated at checkout.</p>
            <button onClick={() => setCartOpen(false)} className="btn-primary w-full">
              <Link href="/checkout" className="flex w-full items-center justify-center gap-2">Checkout <ArrowRight className="h-4 w-4" /></Link>
            </button>
            <button onClick={() => setCartOpen(false)} className="mt-3 w-full py-2 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-muted hover:text-clay">
              Continue shopping
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
