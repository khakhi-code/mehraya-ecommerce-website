"use client";

import Link from "next/link";
import { useState } from "react";
import { Send, Sparkles, X } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import type { ProductCardData } from "@/lib/queries";

type Message = { from: "bot" | "user"; text: string; products?: ProductCardData[] };

const SUGGESTIONS = ["Something for a wedding", "Everyday cotton", "Trousers please", "Gifts under $40"];

export function StylistWidget() {
  const { money } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: "Assalam-o-Alaikum. I'm the MEHRAYA stylist. Tell me the occasion, a piece you have in mind, or a budget — I'll pull together a few options." },
  ]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setInput("");
    setMessages((prev) => [...prev, { from: "user", text }]);
    setBusy(true);
    try {
      const res = await fetch("/api/stylist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json().catch(() => ({}));
      setMessages((prev) => [...prev, { from: "bot", text: data.reply || "Let me know a little more and I'll find the right piece.", products: data.products }]);
    } catch {
      setMessages((prev) => [...prev, { from: "bot", text: "I'm having a moment. Please try again." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-6 left-5 z-[65] sm:left-8">
      {open && (
        <div className="animate-fade-up mb-4 flex h-[420px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden border border-line bg-[var(--card)] shadow-lift">
          <div className="flex items-center justify-between bg-ink px-5 py-4 text-cream">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-gold" strokeWidth={1.5} />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em]">MEHRAYA Stylist</p>
                <p className="mt-0.5 text-[10px] text-cream/60">Personal shopping, no appointment</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close stylist"><X className="h-4 w-4" /></button>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "flex justify-end" : ""}>
                <div className={`max-w-[85%] rounded-sm px-3.5 py-2.5 text-xs leading-relaxed ${m.from === "user" ? "bg-clay text-white" : "bg-[var(--bg-alt)]"}`}>
                  {m.text}
                  {m.products && m.products.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {m.products.map((p) => (
                        <Link key={p.id} href={`/shop/${p.slug}`} onClick={() => setOpen(false)} className="group block bg-[var(--card)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.image ?? "/images/placeholder-model.svg"} alt={p.name} className="h-20 w-full object-cover" />
                          <p className="truncate px-2 py-1.5 text-[10px] font-medium group-hover:text-clay">{p.name}</p>
                          <p className="px-2 pb-1.5 text-[10px] text-muted">{money(p.price)}</p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && <p className="text-[11px] italic text-muted">Thinking…</p>}
          </div>
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-1.5 px-4 pb-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="chip text-[9px] normal-case tracking-normal hover:border-clay hover:text-clay">{s}</button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 border-t border-line px-3 py-3"
          >
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask me anything…" className="field !py-2 text-xs" />
            <button type="submit" aria-label="Send" className="p-2 transition hover:text-clay"><Send className="h-4 w-4" /></button>
          </form>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-ink px-4 py-3.5 text-cream shadow-lift transition hover:bg-clay"
      >
        <Sparkles className="h-4 w-4 text-gold" strokeWidth={1.5} />
        <span className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] sm:inline">Ask the stylist</span>
      </button>
    </div>
  );
}
