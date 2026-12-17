"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";

const FAQS = [
  { q: "How do I choose my size?", a: "Every product page has a size guide with garment measurements. Measure a piece you already love and compare — if you're between sizes, we recommend sizing up for a relaxed fit.", id: "sizing" },
  { q: "Are the garments stitched and ready to wear?", a: "Yes. Everything in the collection is fully stitched and comes in standard sizes. No tailoring is required." },
  { q: "How long does delivery take?", a: "Most orders arrive within 3–5 working days. You'll receive tracking details as soon as your parcel leaves our studio." },
  { q: "What does shipping cost?", a: "Shipping is complimentary on orders over $50. Below that, a flat fee of $5.99 applies." },
  { q: "Can I return or exchange something?", a: "Yes — within 7 days of delivery, provided the piece is unworn, unwashed and has its original tags. See our Shipping & Returns page for the full policy." },
  { q: "Which payment methods do you accept?", a: "Cash on Delivery, Bank Transfer, and mobile wallets (JazzCash / Easypaisa). Card payments are available once our live gateway is enabled." },
  { q: "Can I track my order?", a: "Absolutely. Use the Track Order page with your order number and email, or follow the link in your confirmation email." },
  { q: "Do you ship internationally?", a: "We currently deliver across Pakistan. Contact us for international requests and we'll do our best to help." },
  { q: "How do I care for my clothes?", a: "Each product page lists fabric-specific care instructions. As a rule: gentle cold wash, no bleach, and a warm iron on the reverse." },
];

export default function FaqPage() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <>
      <PageHero eyebrow="Good to know" title="Frequently" italic="asked." description="Everything you might want to know before you add something to your bag." />
      <div className="shell max-w-4xl py-16 lg:py-24">
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((f, i) => (
            <div key={f.q} id={f.id}>
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left">
                <span className="text-sm font-medium sm:text-base">{f.q}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 transition ${open === i ? "rotate-180 text-clay" : ""}`} />
              </button>
              {open === i && <p className="animate-fade-in pb-6 text-sm leading-[1.85] text-muted">{f.a}</p>}
            </div>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-muted">Still curious? <Link href="/contact" className="font-semibold text-clay hover:underline">Ask us directly</Link></p>
      </div>
    </>
  );
}
