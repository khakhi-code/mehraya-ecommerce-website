"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Heart, Menu, Moon, Search, ShoppingBag, Sun, UserRound, X, ChevronRight } from "lucide-react";
import { NAV_CATEGORIES } from "@/lib/constants";
import { useStore } from "@/components/providers/store-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/lib/queries";

export function Header() {
  const { itemCount, wishlist, setCartOpen, theme, toggleTheme, currency, setCurrency, money } = useStore();
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductCardData[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setHovered(null);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.products ?? []);
      } catch {
        setResults([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      <header className={cn("sticky top-0 z-50 border-b border-line bg-[var(--bg)]/95 backdrop-blur-md transition-shadow", scrolled && "shadow-soft")}>
        <div className="shell flex h-[72px] items-center justify-between gap-6">
          {/* Left */}
          <div className="flex flex-1 items-center gap-3">
            <button className="-ml-2 p-2 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <nav className="hidden items-center gap-7 lg:flex" onMouseLeave={() => setHovered(null)}>
              {NAV_CATEGORIES.map((item) => (
                <div key={item.label} className="relative" onMouseEnter={() => setHovered(item.label)}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-1 py-6 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors hover:text-clay"
                  >
                    {item.label}
                  </Link>
                  {hovered === item.label && (
                    <div className="animate-fade-in absolute left-0 top-full z-50 w-[440px] border border-line bg-[var(--card)] p-6 shadow-lift">
                      <div className="mb-5 flex items-center justify-between">
                        <p className="eyebrow">Shop {item.label}</p>
                        <Link href={item.href} className="text-[10px] font-semibold uppercase tracking-[0.14em] text-clay hover:underline">
                          View all
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-5">
                        {item.children.map((child) => (
                          <Link key={child.label} href={child.href} className="group block">
                            <div className="relative aspect-[4/3] overflow-hidden bg-paper">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={child.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                            </div>
                            <p className="mt-2.5 text-xs font-medium">{child.label}</p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              <Link href="/shop?sort=newest" className="py-6 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors hover:text-clay">
                New Arrivals
              </Link>
              <Link href="/about" className="py-6 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors hover:text-clay">
                Our Story
              </Link>
            </nav>
          </div>

          {/* Brand */}
          <Link href="/" className="shrink-0 text-center" aria-label="Mehraya home">
            <span className="display block text-[27px] leading-none tracking-[0.08em] sm:text-[31px]">
              MEHR<span className="text-clay">AYA</span>
            </span>
            <span className="mt-1 hidden text-[7px] uppercase tracking-[0.42em] text-muted sm:block">Threads of modern tradition</span>
          </Link>

          {/* Right actions */}
          <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
            <button onClick={() => setSearchOpen(true)} className="p-2.5 transition hover:text-clay" aria-label="Search">
              <Search className="h-[19px] w-[19px]" strokeWidth={1.6} />
            </button>
            <button
              onClick={() => setCurrency(currency === "USD" ? "PKR" : "USD")}
              className="hidden px-2 py-2 text-[10px] font-semibold tracking-[0.12em] transition hover:text-clay sm:block"
              title="Switch currency"
            >
              {currency}
            </button>
            <button onClick={toggleTheme} className="hidden p-2.5 transition hover:text-clay sm:block" aria-label="Toggle theme">
              {theme === "light" ? <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} /> : <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} />}
            </button>
            <Link
              href={user ? "/account" : "/login"}
              className="hidden p-2.5 transition hover:text-clay sm:block"
              aria-label="Account"
            >
              <UserRound className="h-[19px] w-[19px]" strokeWidth={1.6} />
            </Link>
            <Link href="/wishlist" className="relative hidden p-2.5 transition hover:text-clay sm:block" aria-label="Favourites">
              <Heart className="h-[19px] w-[19px]" strokeWidth={1.6} />
              {wishlist.length > 0 && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-clay" />}
            </Link>
            <button onClick={() => setCartOpen(true)} className="relative p-2.5 transition hover:text-clay" aria-label="Open bag">
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.6} />
              {itemCount > 0 && (
                <span className="absolute right-0 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[9px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Search overlay */}
      {searchOpen && (
        <div className="animate-fade-in fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm" onMouseDown={() => setSearchOpen(false)}>
          <div className="animate-fade-up bg-[var(--bg)] px-5 pb-10 pt-8 sm:px-8" onMouseDown={(e) => e.stopPropagation()}>
            <div className="shell">
              <div className="mb-6 flex items-center justify-between">
                <p className="eyebrow">Search the collection</p>
                <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="p-2">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mx-auto max-w-3xl">
                <div className="flex items-center gap-4 border-b border-ink/30 pb-3">
                  <Search className="h-5 w-5 shrink-0 text-muted" />
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Try ‘emerald kurta’, ‘trousers’, ‘cotton’…"
                    className="w-full bg-transparent font-display text-2xl outline-none placeholder:text-muted/50 sm:text-4xl"
                  />
                </div>
                {query.length >= 2 && (
                  <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {results.length ? results.map((p) => (
                      <Link key={p.id} href={`/shop/${p.slug}`} className="group block">
                        <div className="aspect-[3/4] overflow-hidden bg-paper">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.image ?? "/images/placeholder-model.svg"} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        </div>
                        <p className="mt-2 truncate text-xs font-medium">{p.name}</p>
                        <p className="text-xs text-muted">{money(p.price)}</p>
                      </Link>
                    )) : <p className="col-span-full py-6 text-center text-sm text-muted">No pieces matched “{query}”.</p>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] bg-ink/50 backdrop-blur-sm" onMouseDown={() => setMobileOpen(false)}>
          <div className="animate-slide-in h-full w-[86%] max-w-sm overflow-y-auto bg-[var(--bg)] p-6" onMouseDown={(e) => e.stopPropagation()}>
            <div className="mb-10 flex items-center justify-between">
              <span className="display text-2xl tracking-[0.08em]">MEHR<span className="text-clay">AYA</span></span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <nav className="space-y-1">
              <MobileLink href="/shop" label="Shop All" />
              {NAV_CATEGORIES.map((item) => (
                <div key={item.label}>
                  <MobileLink href={item.href} label={item.label} />
                  <div className="ml-4 space-y-1 border-l border-line pl-4">
                    {item.children.map((c) => <MobileLink key={c.label} href={c.href} label={c.label} small />)}
                  </div>
                </div>
              ))}
              <MobileLink href="/shop?sort=newest" label="New Arrivals" />
              <MobileLink href="/about" label="Our Story" />
              <MobileLink href="/contact" label="Contact" />
            </nav>
            <div className="mt-10 flex items-center gap-3 border-t border-line pt-6">
              <button onClick={toggleTheme} className="btn-outline !px-4 !py-2.5">
                {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} {theme === "light" ? "Dark" : "Light"}
              </button>
              <button onClick={() => setCurrency(currency === "USD" ? "PKR" : "USD")} className="btn-outline !px-4 !py-2.5">
                {currency} <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-6 text-xs text-muted">
              {loading ? "…" : user ? `Signed in as ${user.firstName || user.email}` : <Link href="/login" className="text-clay">Sign in or create an account</Link>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MobileLink({ href, label, small }: { href: string; label: string; small?: boolean }) {
  return (
    <Link href={href} className={cn("block py-2.5 uppercase tracking-[0.14em] transition hover:text-clay", small ? "text-[10px] text-muted" : "text-xs font-semibold")}>
      {label}
    </Link>
  );
}
