"use client";

import { useEffect, useState } from "react";
import { Check, Star, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";

type Review = { id: string; rating: number; title: string; comment: string; isApproved: boolean; createdAt: string; product: { name: string }; user: { firstName: string; lastName: string; email: string } };

export default function AdminReviewsPage() {
  const { toast } = useStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState("false");
  function load() { fetch(`/api/admin/reviews?approved=${filter}`, { cache: "no-store" }).then((r) => r.json()).then((d) => setReviews(d.reviews ?? [])).catch(() => {}); }
  useEffect(load, [filter]);
  async function moderate(r: Review, approved: boolean) { const res = await fetch(`/api/admin/reviews/${r.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isApproved: approved }) }); if (res.ok) { toast(approved ? "Review published" : "Review hidden"); load(); } }
  async function remove(r: Review) { if (!confirm("Delete this review?")) return; await fetch(`/api/admin/reviews/${r.id}`, { method: "DELETE" }); toast("Review deleted", "info"); load(); }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Community</p><h1 className="display mt-2 text-4xl sm:text-5xl">Reviews</h1></div>
        <div className="flex gap-2">{[["false", "Pending"], ["true", "Published"], ["all", "All"]].map(([v, l]) => <button key={v} onClick={() => setFilter(v)} className={`chip !py-2 text-[9px] ${filter === v ? "border-ink bg-ink text-cream" : ""}`}>{l}</button>)}</div>
      </div>
      {reviews.length === 0 ? <div className="card p-16 text-center text-sm text-muted">Nothing here.</div> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {reviews.map((r) => (
            <div key={r.id} className="card p-6">
              <div className="flex items-start justify-between gap-4">
                <div><p className="text-sm font-semibold">{r.product.name}</p><p className="mt-1 text-[11px] text-muted">{r.user.firstName} {r.user.lastName[0]}. · {new Date(r.createdAt).toLocaleDateString("en-GB")}</p></div>
                <div className="flex gap-0.5">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-3 w-3 fill-gold text-gold" />)}</div>
              </div>
              {r.title && <p className="mt-4 text-xs font-semibold">{r.title}</p>}
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{r.comment}</p>
              <div className="mt-5 flex gap-2">
                {!r.isApproved && <button onClick={() => moderate(r, true)} className="chip !py-1.5 text-[9px] border-sage text-sage"><Check className="h-3 w-3" /> Publish</button>}
                {r.isApproved && <button onClick={() => moderate(r, false)} className="chip !py-1.5 text-[9px]">Hide</button>}
                <button onClick={() => remove(r)} className="chip !py-1.5 text-[9px] ml-auto hover:border-clay hover:text-clay"><Trash2 className="h-3 w-3" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
