import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-72px)] lg:grid-cols-2">
      {/* Form */}
      <div className="flex items-center justify-center px-5 py-14 sm:px-10 lg:py-20">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-10 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted hover:text-clay"><ArrowLeft className="h-3.5 w-3.5" /> Back to store</Link>
          <p className="eyebrow">Welcome to MEHRAYA</p>
          <h1 className="display mt-3 text-5xl leading-none sm:text-6xl">{title}</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-10">{children}</div>
          {footer && <div className="mt-8 border-t border-line pt-6 text-center text-xs text-muted">{footer}</div>}
        </div>
      </div>

      {/* Editorial panel */}
      <div className="relative hidden overflow-hidden bg-cocoa lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/editorial/hero-bg.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-14 text-cream">
          <div className="mb-5 flex gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />)}</div>
          <blockquote className="display max-w-lg text-4xl leading-tight">
            “Clothes that feel like you — only more so.”
          </blockquote>
          <p className="mt-5 text-[10px] uppercase tracking-[0.2em] text-cream/60">The MEHRAYA community</p>
        </div>
      </div>
    </div>
  );
}
