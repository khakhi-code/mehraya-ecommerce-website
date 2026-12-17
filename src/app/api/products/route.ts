import { NextRequest, NextResponse } from "next/server";
import { getFacets, getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const result = await getProducts({
    id: sp.get("id") || undefined,
    q: sp.get("q") || undefined,
    category: sp.get("category") || undefined,
    size: sp.get("size") || undefined,
    color: sp.get("color") || undefined,
    minPrice: sp.has("minPrice") ? Number(sp.get("minPrice")) : undefined,
    maxPrice: sp.has("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
    onSale: sp.get("onSale") === "true",
    featured: sp.get("featured") === "true",
    sort: sp.get("sort") || undefined,
    page: Number(sp.get("page")) || 1,
    limit: Number(sp.get("limit")) || 12,
  });
  if (sp.get("facets") === "true") {
    return NextResponse.json({ ...result, facets: await getFacets() });
  }
  return NextResponse.json(result);
}
