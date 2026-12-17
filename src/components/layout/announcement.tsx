"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function Announcement() {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="relative bg-ink text-cream">
      <div className="shell flex h-9 items-center justify-center text-center text-[10px] font-medium uppercase tracking-[0.22em]">
        <span className="hidden sm:inline">Complimentary shipping on orders over $50 &nbsp;·&nbsp; Easy 7-day returns</span>
        <span className="sm:hidden">Free shipping over $50</span>
        <button
          onClick={() => setHidden(true)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-cream/60 transition hover:text-cream"
          aria-label="Dismiss announcement"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
