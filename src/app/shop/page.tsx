import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { getFacets, getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop the Collection",
  description: "Browse every MEHRAYA piece. Filter by category, size, colour and price.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const value = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const initial = await getProducts({
    q: value("q") || undefined,
    category: value("category") || undefined,
    size: value("size") || undefined,
    color: value("color") || undefined,
    minPrice: value("minPrice") ? Number(value("minPrice")) : undefined,
    maxPrice: value("maxPrice") ? Number(value("maxPrice")) : undefined,
    onSale: value("onSale") === "true",
    sort: value("sort") || undefined,
    page: Number(value("page")) || 1,
  });
  const facets = await getFacets();
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) if (typeof v === "string") params[k] = v;
  return <ShopBrowser initial={initial} facets={facets} params={params} />;
}
