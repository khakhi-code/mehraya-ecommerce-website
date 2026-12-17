"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Heart, Minus, Plus, Ruler, ShieldCheck, Star, Truck, RotateCcw } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import type { ProductVariant, SizeChart, SizeChartRow, Review, Product } from "@prisma/client";

export type DetailProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  fabric: string;
  material: string;
  fit: string;
  careInstructions: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  stock: number;
  ratingAverage: number;
  ratingCount: number;
  category: { name: string; slug: string } | null;
  variants: ProductVariant[];
  sizeChart: (SizeChart & { rows: SizeChartRow[] }) | null;
  reviews: (Review & { user: { firstName: string; lastName: string } })[];
};

export function ProductDetail({
  product,
  delivery,
  returnsPolicy,
}: {
  product: DetailProduct;
  delivery: string;
  returnsPolicy: string;
}) {
  const { money, addToCart, wishlist, toggleWishlist, toast } = useStore();
  const { user } = useAuth();
  const activeVariants = product.variants.filter((v) => v.isActive);
  const colors = Array.from(new Map(activeVariants.map((v) => [v.color || "Signature", v])).values());
  const [color, setColor] = useState(colors[0]?.color || "Signature");
  const sizes = activeVariants.filter((v) => (v.color || "Signature") === color);
  const [size, setSize] = useState<string>(sizes.find((v) => v.stock > 0)?.size || sizes[0]?.size || "");
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [openSection, setOpenSection] = useState<string | null>("details");
  const [showGuide, setShowGuide] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);

  const selected = sizes.find((v) => v.size === size) ?? null;
  const maxQty = Math.min(10, selected?.stock ?? product.stock);
  const saved = wishlist.includes(product.id);
  const discount = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  async function add() {
    if (!selected) { toast("Choose a size first", "error"); return; }
    setBusy(true);
    await addToCart(product.id, selected.id, quantity);
    setBusy(false);
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { toast("Please sign in to write a review", "error"); return; }
    setReviewBusy(true);
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, title: reviewTitle, comment: reviewText }),
      });
      const data = await res.json().catch(() => ({}));
      toast(res.ok ? "Thank you — your review is awaiting approval." : data.error || "Could not submit review", res.ok ? "success" : "error");
      if (res.ok) { setReviewOpen(false); setReviewText(""); setReviewTitle(""); }
    } finally {
      setReviewBusy(false);
    }
  }

  const images = [product.image ?? "/images/placeholder-model.svg"];

  return (
    <>
      <div className="shell py-6">
        <nav className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted">
          <Link href="/" className="hover:text-clay">Home</Link><span>/</span>
          <Link href="/shop" className="hover:text-clay">Shop</Link><span>/</span>
          {product.category && <><Link href={`/categories/${product.category.slug}`} className="hover:text-clay">{product.category.name}</Link><span>/</span></>}
          <span className="truncate text-ink dark:text-cream">{product.name}</span>
        </nav>
      </div>

      <div className="shell grid gap-12 pb-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[3/4] overflow-hidden bg-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={activeImage}
              src={images[activeImage]}
              alt={product.name}
              className="h-full w-full object-cover"
              style={{ objectPosition: activeImage === 1 ? "center top" : activeImage === 2 ? "center bottom" : "center" }}
            />
            {discount > 0 && <span className="absolute left-4 top-4 bg-clay px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">-{discount}% off</span>}
            <button
              onClick={() => toggleWishlist(product.id)}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-cream/90 transition hover:bg-clay hover:text-white"
              aria-label="Save to favourites"
            >
              <Heart className={cn("h-4 w-4", saved && "fill-clay text-clay")} />
            </button>
          </div>
          <div className="mt-3 flex gap-3">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={cn("h-24 w-20 overflow-hidden border-2 transition", activeImage === i ? "border-clay" : "border-transparent hover:border-line")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={images[0]} alt="" className="h-full w-full object-cover" style={{ objectPosition: i === 1 ? "center top" : i === 2 ? "center bottom" : "center", transform: i === 1 ? "scale(1.4)" : i === 2 ? "scale(1.5)" : "none" }} />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">{product.category?.name ?? "The Collection"}</p>
          <h1 className="display mt-3 text-5xl leading-[1.02] sm:text-6xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1">
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} className={cn("h-3.5 w-3.5", i < Math.round(product.ratingAverage) ? "fill-gold text-gold" : "text-line")} />)}
              <span className="ml-1 text-xs text-muted">{product.ratingAverage > 0 ? `${product.ratingAverage} (${product.ratingCount})` : "Be the first to review"}</span>
            </div>
            <span className="h-3 w-px bg-line" />
            <span className="text-[10px] uppercase tracking-[0.14em] text-sage">In stock</span>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <span className="display text-3xl">{money(product.price)}</span>
            {product.compareAtPrice && <span className="text-lg text-muted line-through">{money(product.compareAtPrice)}</span>}
          </div>
          <p className="mt-5 max-w-lg text-sm leading-[1.85] text-muted">{product.shortDescription || product.description}</p>

          {colors.length > 1 && (
            <div className="mt-8">
              <p className="label">Colour — <span className="text-ink dark:text-cream">{color}</span></p>
              <div className="mt-3 flex gap-3">
                {colors.map((v) => (
                  <button
                    key={v.color || v.id}
                    onClick={() => { setColor(v.color || "Signature"); setSize(v.size); }}
                    aria-label={v.color}
                    className={cn("h-9 w-9 rounded-full border-2 transition", color === (v.color || "Signature") ? "border-clay ring-2 ring-clay/25" : "border-line")}
                    style={{ background: v.colorHex || "#A9634A" }}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="mt-7">
            <div className="mb-3 flex items-center justify-between">
              <p className="label !mb-0">Size — <span className="text-ink dark:text-cream">{size || "—"}</span></p>
              <button onClick={() => setShowGuide(!showGuide)} className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-clay hover:underline">
                <Ruler className="h-3.5 w-3.5" /> Size guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {sizes.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setSize(v.size)}
                  disabled={v.stock === 0}
                  className={cn(
                    "flex h-11 min-w-11 items-center justify-center border px-3 text-xs font-semibold transition",
                    size === v.size ? "border-ink bg-ink text-cream dark:border-cream dark:bg-cream dark:text-ink" : "border-line hover:border-ink",
                    v.stock === 0 && "cursor-not-allowed opacity-30 line-through"
                  )}
                >
                  {v.size}
                </button>
              ))}
            </div>
            {showGuide && product.sizeChart && (
              <div className="animate-fade-in mt-4 overflow-x-auto border border-line">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--bg-alt)] text-[10px] uppercase tracking-wider">
                    <tr>{["Size", "Chest", "Waist", "Hip", "Shoulder", "Length", "Sleeve"].map((h) => <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {product.sizeChart.rows.map((r) => (
                      <tr key={r.id} className="border-t border-line">
                        <td className="px-3 py-2 font-semibold">{r.size}</td>
                        <td className="px-3 py-2">{r.chest}</td><td className="px-3 py-2">{r.waist}</td>
                        <td className="px-3 py-2">{r.hip}</td><td className="px-3 py-2">{r.shoulder}</td>
                        <td className="px-3 py-2">{r.length}</td><td className="px-3 py-2">{r.sleeve}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="border-t border-line px-3 py-2 text-[10px] text-muted">{product.sizeChart.notes}</p>
              </div>
            )}
          </div>

          <div className="mt-8 flex items-stretch gap-3">
            <div className="flex items-center border border-line">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
              <span className="min-w-8 text-center text-sm">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(maxQty, quantity + 1))} className="px-4 py-3" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
            </div>
            <button onClick={add} disabled={busy || maxQty === 0} className="btn-primary flex-1">
              {busy ? "Adding…" : maxQty === 0 ? "Sold out" : "Add to bag"}
            </button>
          </div>
          {selected && selected.stock <= 3 && <p className="mt-2 text-[11px] text-clay">Only {selected.stock} left in size {selected.size}.</p>}

          <div className="mt-8 grid grid-cols-3 gap-3 border-y border-line py-5 text-center">
            {[
              { icon: Truck, label: delivery },
              { icon: RotateCcw, label: `${returnsPolicy ? "7-day" : "Easy"} returns` },
              { icon: ShieldCheck, label: "Secure payment" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.1em] text-muted">
                <Icon className="h-5 w-5 text-clay" strokeWidth={1.3} /><span className="leading-tight">{label}</span>
              </div>
            ))}
          </div>

          {/* Accordions */}
          <div className="mt-6 divide-y divide-line border-y border-line">
            {[
              { key: "details", title: "Product details", content: <p className="text-sm leading-[1.85] text-muted">{product.description}</p> },
              { key: "fabric", title: "Fabric & care", content: (
                <div className="space-y-2 text-sm leading-relaxed text-muted">
                  {product.fabric && <p><strong className="text-ink dark:text-cream">Fabric:</strong> {product.fabric}</p>}
                  {product.material && <p><strong className="text-ink dark:text-cream">Material:</strong> {product.material}</p>}
                  {product.fit && <p><strong className="text-ink dark:text-cream">Fit:</strong> {product.fit}</p>}
                  <p><strong className="text-ink dark:text-cream">Care:</strong> {product.careInstructions || "Gentle machine wash cold. Do not bleach. Warm iron."}</p>
                </div>
              ) },
              { key: "shipping", title: "Shipping & returns", content: (
                <div className="space-y-2 text-sm leading-relaxed text-muted">
                  <p>{delivery}</p>
                  <p>{returnsPolicy}</p>
                </div>
              ) },
            ].map((section) => (
              <div key={section.key}>
                <button onClick={() => setOpenSection(openSection === section.key ? null : section.key)} className="flex w-full items-center justify-between py-4 text-left text-[11px] font-semibold uppercase tracking-[0.14em]">
                  {section.title}<ChevronDown className={cn("h-4 w-4 transition", openSection === section.key && "rotate-180")} />
                </button>
                {openSection === section.key && <div className="animate-fade-in pb-5">{section.content}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="border-t border-line bg-[var(--bg-alt)] py-16 lg:py-20">
        <div className="shell max-w-4xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">From the community</p>
              <h2 className="display mt-3 text-5xl">Reviews</h2>
            </div>
            <button onClick={() => setReviewOpen(!reviewOpen)} className="btn-outline !px-6 !py-3">Write a review</button>
          </div>

          {reviewOpen && (
            <form onSubmit={submitReview} className="card mb-8 space-y-4 p-6">
              <p className="text-sm font-medium">How did it feel?</p>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                    <Star className={cn("h-6 w-6", n <= rating ? "fill-gold text-gold" : "text-line")} />
                  </button>
                ))}
              </div>
              <input value={reviewTitle} onChange={(e) => setReviewTitle(e.target.value)} placeholder="Title (optional)" className="field" />
              <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Tell us about the fit, fabric and finish…" rows={4} className="field" required />
              <button disabled={reviewBusy} className="btn-primary">{reviewBusy ? "Submitting…" : "Submit review"}</button>
              <p className="text-[10px] text-muted">Reviews are published after a quick moderation check.</p>
            </form>
          )}

          {product.reviews.length ? (
            <div className="divide-y divide-line border-y border-line">
              {product.reviews.map((r) => (
                <div key={r.id} className="py-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-xs font-semibold">{(r.user.firstName || "M")[0]}</span>
                      <div>
                        <p className="text-sm font-medium">{r.user.firstName} {r.user.lastName[0]}.</p>
                        <p className="text-[10px] uppercase tracking-wider text-sage">{r.verifiedPurchase ? "Verified purchase" : "Customer"}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-3 w-3 fill-gold text-gold" />)}</div>
                  </div>
                  {r.title && <p className="mt-4 text-sm font-semibold">{r.title}</p>}
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{r.comment}</p>
                </div>
              ))}
            </div>
          ) : <p className="border border-line py-10 text-center text-sm text-muted">No reviews yet. Yours could be the first.</p>}
        </div>
      </section>
    </>
  );
}
