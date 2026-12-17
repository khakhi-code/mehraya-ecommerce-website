"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Plus, Star, X } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/lib/queries";

export function ProductCard({ product, index = 0 }: { product: ProductCardData; index?: number }) {
  const { money, addToCart, wishlist, toggleWishlist } = useStore();
  const [sizeOpen, setSizeOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const saved = wishlist.includes(product.id);
  const discount = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  async function quickAdd(variantId?: string) {
    setBusy(true);
    await addToCart(product.id, variantId ?? null, 1);
    setBusy(false);
    setSizeOpen(false);
  }

  return (
    <div className="group/card relative animate-fade-up" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
      <div className="relative aspect-[3/4] overflow-hidden bg-paper">
        <Link href={`/shop/${product.slug}`} className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image ?? "/images/placeholder-model.svg"}
            alt={product.name}
            className="card-img h-full w-full object-cover"
            loading="lazy"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-col gap-1.5">
            {discount > 0 && <span className="bg-clay px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white">-{discount}%</span>}
            {product.newArrival && <span className="bg-cream px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-ink">New</span>}
          </div>
          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label={saved ? "Remove from favourites" : "Save to favourites"}
            className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-ink shadow-sm transition hover:bg-clay hover:text-white"
          >
            <Heart className={cn("h-4 w-4", saved && "fill-clay text-clay")} strokeWidth={1.6} />
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 translate-y-full p-3 transition-transform duration-300 group-hover/card:translate-y-0">
          {sizeOpen ? (
            <div className="animate-fade-in w-full bg-cream p-3 shadow-lift">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[9px] font-bold uppercase tracking-[0.16em]">Select size</span>
                <button onClick={() => setSizeOpen(false)} aria-label="Close"><X className="h-3.5 w-3.5" /></button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {product.sizes.length ? product.sizes.map((s) => (
                  <button key={s} onClick={() => quickAdd(product.variantIds[s])} disabled={busy} className="min-w-9 border border-line px-2 py-1.5 text-[10px] font-semibold hover:border-clay hover:bg-ink hover:text-cream">
                    {s}
                  </button>
                )) : <span className="text-[10px] text-muted">Available in store</span>}
              </div>
            </div>
          ) : (
            <button onClick={() => (product.sizes.length ? setSizeOpen(true) : quickAdd())} disabled={busy} className="btn-primary w-full !py-3 text-[10px]">
              <Plus className="h-3.5 w-3.5" /> Quick Add
            </button>
          )}
        </div>
      </div>

      <div className="pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{product.category?.name ?? "Collection"}</p>
          {product.ratingCount > 0 && (
            <span className="flex items-center gap-1 text-[10px] text-muted"><Star className="h-3 w-3 fill-gold text-gold" /> {product.ratingAverage}</span>
          )}
        </div>
        <Link href={`/shop/${product.slug}`} className="mt-1.5 block truncate text-sm font-medium transition hover:text-clay">{product.name}</Link>
        <p className="mt-1 truncate text-[11px] text-muted">{product.shortDescription}</p>
        <div className="mt-2 flex items-center gap-2">
          <span className={cn("text-sm font-semibold", product.compareAtPrice && "text-clay")}>{money(product.price)}</span>
          {product.compareAtPrice && <span className="text-xs text-muted line-through">{money(product.compareAtPrice)}</span>}
        </div>
        {product.colors.length > 0 && (
          <div className="mt-2.5 flex items-center gap-1.5">
            {product.colors.map((c) => (
              <span key={c.name} title={c.name} className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: c.hex }} />
            ))}
            {product.colors.length > 1 && <span className="text-[9px] text-muted">+{product.colors.length}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
