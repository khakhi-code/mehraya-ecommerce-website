import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ products: [] });
  const { products } = await getProducts({ q, limit: 6, sort: "popular" });
  return NextResponse.json({ products });
}
