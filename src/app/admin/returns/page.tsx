"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/components/providers/store-provider";

type Request = { id: string; order: { orderNumber: string }; email: string; requestType: string; reason: string; itemsSummary: string; status: string; adminNotes: string; createdAt: string };

export default function AdminReturnsPage() {
  const { toast } = useStore();
  const [requests, setRequests] = useState<Request[]>([]);
  function load() { fetch("/api/admin/returns", { cache: "no-store" }).then((r) => r.json()).then((d) => setRequests(d.requests ?? [])).catch(() => {}); }
  useEffect(load, []);
  async function update(r: Request, status: string) { const res = await fetch(`/api/admin/returns/${r.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, adminNotes: r.adminNotes }) }); if (res.ok) { toast("Request updated"); load(); } }

  return (
    <div>
      <div className="mb-8"><p className="eyebrow">Customer care</p><h1 className="display mt-2 text-4xl sm:text-5xl">Returns & exchanges</h1></div>
      {requests.length === 0 ? <div className="card p-16 text-center text-sm text-muted">No return requests yet.</div> : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div><p className="text-sm font-semibold">{r.order.orderNumber} · <span className="capitalize text-clay">{r.requestType}</span></p><p className="mt-1 text-xs text-muted">{r.email} · {new Date(r.createdAt).toLocaleDateString("en-GB")}</p></div>
                <span className="chip !py-1 text-[9px]">{r.status}</span>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted">{r.reason}</p>
              {r.itemsSummary && <p className="mt-2 text-[10px] text-muted">Items: {r.itemsSummary}</p>}
              <div className="mt-5 flex flex-wrap gap-2">
                {["Approved", "Rejected", "Completed"].map((s) => <button key={s} onClick={() => update(r, s)} className={`chip !py-1.5 text-[9px] ${r.status === s ? "border-ink bg-ink text-cream" : "hover:border-clay hover:text-clay"}`}>Mark {s}</button>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
