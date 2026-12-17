"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Facebook, Instagram, Youtube, MapPin, Mail, Phone } from "lucide-react";
import { FOOTER_LINKS } from "@/lib/constants";
import { useStore } from "@/components/providers/store-provider";

export function Footer() {
  const { toast } = useStore();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      toast(res.ok ? "You're on the list. Welcome to MEHRAYA." : data.error || "Something went wrong", res.ok ? "success" : "error");
      if (res.ok) setEmail("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <footer className="border-t border-line bg-[var(--bg-alt)]">
      <div className="shell py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <p className="eyebrow">Theedit letter</p>
            <h3 className="display mt-4 max-w-md text-4xl leading-[1.05] sm:text-5xl">
              A little more <em className="text-clay">considered</em>, delivered.
            </h3>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              New arrivals, styling notes and the occasional good story. No noise.
            </p>
            <form onSubmit={subscribe} className="mt-7 flex max-w-md items-center border-b border-ink/40 pb-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted/60"
                required
              />
              <button type="submit" disabled={busy} aria-label="Subscribe" className="p-2 transition hover:text-clay">
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {FOOTER_LINKS.map((col) => (
              <div key={col.title}>
                <p className="eyebrow mb-5">{col.title}</p>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-sm text-muted transition hover:text-clay">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-8 border-t border-line pt-10 md:grid-cols-[1fr_auto]">
          <div>
            <Link href="/" className="display inline-block text-3xl tracking-[0.08em]">MEHR<span className="text-clay">AYA</span></Link>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted">
              Ready-to-wear clothing rooted in craft, cut for the way you actually live.
            </p>
            <div className="mt-5 flex flex-col gap-2 text-xs text-muted">
              <span className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> Lahore · Karachi · Islamabad</span>
              <span className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> hello@mehraya.pk</span>
              <span className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> +92 300 1234567</span>
            </div>
          </div>
          <div className="flex items-start gap-3">
            {[Instagram, Facebook, Youtube].map((Icon, i) => (
              <a key={i} href="#" aria-label="Social" className="flex h-9 w-9 items-center justify-center rounded-full border border-line transition hover:border-clay hover:text-clay">
                <Icon className="h-4 w-4" strokeWidth={1.5} />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-[10px] uppercase tracking-[0.14em] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} MEHRAYA. All rights reserved.</span>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy" className="hover:text-clay">Privacy</Link>
            <Link href="/terms" className="hover:text-clay">Terms</Link>
            <Link href="/shipping-returns" className="hover:text-clay">Shipping & Returns</Link>
            <Link href="/admin" className="hover:text-clay">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
