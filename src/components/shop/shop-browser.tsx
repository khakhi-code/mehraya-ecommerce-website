"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { cn } from "@/lib/utils";
import type { getProducts, getFacets } from "@/lib/queries";
import type { ProductCardData } from "@/lib/queries";

type Results = Awaited<ReturnType<typeof getProducts>>;
type Facets = Awaited<ReturnType<typeof getFacets>>;

const SORTS = [
  { value: "popular", label: "Featured" },
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export function ShopBrowser({
  initial,
  facets,
  params,
}: {
  initial: Results;
  facets: Facets;
  params: Record<string, string>;
}) {
  const router = useRouter();
  const [filters, setFilters] = useState<Record<string, string>>(params);
  const [results, setResults] = useState<Results>(initial);
  const [loading, setLoading] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [priceOpen, setPriceOpen] = useState(true);

  useEffect(() => {
    const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v && v !== "false"));
    const url = qs.toString() ? `/shop?${qs}` : "/shop";
    router.replace(url, { scroll: false });
    setLoading(true);
    fetch(`/api/products?${qs.toString()}`)
      .then((r) => r.json())
      .then((d) => setResults(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters, router]);

  function set(key: string, value: string) {
    setFilters((prev) => {
      const next: Record<string, string> = { ...prev, page: "1" };
      if (!value || value === "false") delete next[key];
      else next[key] = value;
      return next;
    });
  }

  const activeCount = Object.values(filters).filter((v) => v && v !== "false" && v !== "popular").length;

  return (
    <>
      <div className="border-b border-line bg-[var(--bg-alt)]">
        <div className="shell py-10 lg:py-14">
          <p className="eyebrow">The collection</p>
          <h1 className="display mt-3 text-5xl leading-none sm:text-6xl lg:text-7xl">Shop <em className="text-clay">all</em></h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            {filters.q ? `Showing results for “${filters.q}”. ` : ""}Every piece is stitched, considered and ready to wear.
          </p>
        </div>
      </div>

      <div className="shell py-10 lg:py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileOpen(true)} className="btn-outline !px-4 !py-2.5 lg:hidden">
              <SlidersHorizontal className="h-4 w-4" /> Filters {activeCount > 0 && `(${activeCount})`}
            </button>
            <p className="text-xs text-muted"><span className="font-semibold text-ink dark:text-cream">{results.total}</span> pieces</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-muted sm:block">Sort by</span>
            <div className="relative">
              <select
                value={filters.sort || "popular"}
                onChange={(e) => set("sort", e.target.value)}
                className="appearance-none border border-line bg-transparent py-2.5 pl-4 pr-10 text-xs outline-none focus:border-clay"
              >
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
            </div>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[230px_1fr] lg:gap-14">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <FiltersPanel facets={facets} filters={filters} set={set} onClear={() => setFilters({})} priceOpen={priceOpen} setPriceOpen={setPriceOpen} />
          </aside>

          {/* Results */}
          <div>
            {loading && <div className="mb-6 h-0.5 w-full overflow-hidden bg-line"><div className="h-full w-1/3 animate-shimmer bg-clay" /></div>}
            {results.products.length ? (
              <div className={cn("grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 xl:grid-cols-3", loading && "opacity-60")}>
                {results.products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>
            ) : (
              <div className="flex min-h-[400px] flex-col items-center justify-center border border-line text-center">
                <p className="display text-3xl">No pieces found</p>
                <p className="mt-2 text-sm text-muted">Try loosening a filter or two.</p>
                <button onClick={() => setFilters({})} className="btn-outline mt-6">Clear all filters</button>
              </div>
            )}

            {results.pages > 1 && (
              <div className="mt-14 flex items-center justify-center gap-2">
                {Array.from({ length: results.pages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => { setFilters((prev) => ({ ...prev, page: String(n) })); window.scrollTo({ top: 200, behavior: "smooth" }); }}
                    className={cn("flex h-10 w-10 items-center justify-center border text-xs transition", Number(filters.page || 1) === n ? "border-ink bg-ink text-cream" : "border-line hover:border-ink")}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filters */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[75] bg-ink/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto bg-[var(--bg)] p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="display text-2xl">Filters</h2>
              <button onClick={() => setMobileOpen(false)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <FiltersPanel facets={facets} filters={filters} set={set} onClear={() => setFilters({})} priceOpen={priceOpen} setPriceOpen={setPriceOpen} />
            <button onClick={() => setMobileOpen(false)} className="btn-primary mt-8 w-full">Show {results.total} pieces</button>
          </div>
        </div>
      )}
    </>
  );
}

function FiltersPanel({
  facets,
  filters,
  set,
  onClear,
  priceOpen,
  setPriceOpen,
}: {
  facets: Facets;
  filters: Record<string, string>;
  set: (key: string, value: string) => void;
  onClear: () => void;
  priceOpen: boolean;
  setPriceOpen: (v: boolean) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <p className="eyebrow">Refine</p>
        <button onClick={onClear} className="text-[10px] font-semibold uppercase tracking-[0.14em] text-clay hover:underline">Clear</button>
      </div>

      <div>
        <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em]">Category</p>
        <div className="space-y-2.5">
          {facets.categories.map((c) => (
            <button
              key={c.id}
              onClick={() => set("category", filters.category === c.slug ? "" : c.slug)}
              className="flex w-full items-center justify-between text-left text-xs transition hover:text-clay"
            >
              <span className={cn(c.parentId && "pl-3 text-muted")}>{c.name}</span>
              <span className="text-[10px] text-muted">{c._count.products}</span>
            </button>
          ))}
        </div>
      </div>

      {facets.sizes.length > 0 && (
        <div>
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em]">Size</p>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((s) => (
              <button
                key={s}
                onClick={() => set("size", filters.size === s ? "" : s)}
                className={cn("flex h-9 w-9 items-center justify-center border text-[10px] font-semibold transition", filters.size === s ? "border-ink bg-ink text-cream dark:border-cream dark:bg-cream dark:text-ink" : "border-line hover:border-ink")}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {facets.colors.length > 0 && (
        <div>
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em]">Colour</p>
          <div className="flex flex-wrap gap-2.5">
            {facets.colors.map((c) => (
              <button
                key={c.color}
                onClick={() => set("color", filters.color === c.color ? "" : c.color)}
                title={c.color}
                className={cn("h-7 w-7 rounded-full border-2 transition", filters.color === c.color ? "border-clay ring-2 ring-clay/25" : "border-line")}
                style={{ background: c.colorHex || "#ccc" }}
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <button onClick={() => setPriceOpen(!priceOpen)} className="mb-4 flex w-full items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em]">
          Price <ChevronDown className={cn("h-4 w-4 transition", !priceOpen && "-rotate-90")} />
        </button>
        {priceOpen && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input type="number" placeholder={String(facets.minPrice)} value={filters.minPrice || ""} onChange={(e) => set("minPrice", e.target.value)} className="field !py-2 text-xs" />
              <span className="text-muted">—</span>
              <input type="number" placeholder={String(facets.maxPrice)} value={filters.maxPrice || ""} onChange={(e) => set("maxPrice", e.target.value)} className="field !py-2 text-xs" />
            </div>
            <div className="flex flex-wrap gap-3">
              {[25, 50, 75].map((v) => (
                <button key={v} onClick={() => set("maxPrice", String(v))} className="text-[10px] uppercase tracking-wider text-muted hover:text-clay">Under ${v}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-xs">
        <input type="checkbox" checked={filters.onSale === "true"} onChange={(e) => set("onSale", e.target.checked ? "true" : "")} className="h-4 w-4 accent-clay" />
        On sale only
      </label>
    </div>
  );
}
