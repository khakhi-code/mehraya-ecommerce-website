"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, X } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import type { ProductCardData } from "@/lib/queries";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, money } = useStore();
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (wishlist.length === 0) { setProducts([]); setLoading(false); return; }
    setLoading(true);
    Promise.all(wishlist.map((id) => fetch(`/api/products?id=${id}&limit=1`).then((r) => r.json()).catch(() => ({ products: [] }))))
      .then((results) => setProducts(results.flatMap((r) => r.products ?? [])))
      .finally(() => setLoading(false));
  }, [wishlist]);

  return (
    <div className="shell py-12 lg:py-20">
      <p className="eyebrow">Saved for later</p>
      <div className="mb-12 flex items-end justify-between">
        <h1 className="display mt-3 text-5xl sm:text-6xl">Your <em className="text-clay">favourites</em></h1>
        <Link href="/shop" className="text-[11px] font-semibold uppercase tracking-[0.16em] hover:text-clay">Explore more</Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton aspect-[3/4]" />)}</div>
      ) : products.length === 0 ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center border border-line text-center">
          <Heart className="h-12 w-12 text-muted/40" strokeWidth={1} />
          <p className="display mt-6 text-3xl">Nothing saved yet</p>
          <p className="mt-2 text-sm text-muted">Tap the heart on any piece to keep it here.</p>
          <Link href="/shop" className="btn-primary mt-8">Start exploring</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {products.map((p) => (
            <div key={p.id} className="group relative">
              <Link href={`/shop/${p.slug}`} className="block">
                <div className="relative aspect-[3/4] overflow-hidden bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image ?? "/images/placeholder-model.svg"} alt={p.name} className="card-img h-full w-full object-cover" />
                </div>
              </Link>
              <button onClick={() => toggleWishlist(p.id)} aria-label="Remove" className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 transition hover:bg-clay hover:text-white"><X className="h-4 w-4" /></button>
              <div className="pt-3.5">
                <p className="text-[9px] uppercase tracking-[0.16em] text-muted">{p.category?.name}</p>
                <Link href={`/shop/${p.slug}`} className="mt-1 block truncate text-sm font-medium hover:text-clay">{p.name}</Link>
                <p className="mt-1 text-sm font-semibold">{money(p.price)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
