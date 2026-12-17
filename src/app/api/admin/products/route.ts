import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const products = await prisma.product.findMany({
    where: q ? { name: { contains: q } } : {},
    include: { category: { select: { name: true } }, variants: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const b = await req.json().catch(() => ({}));
  if (!b.name || !b.price) return NextResponse.json({ error: "Name and price are required." }, { status: 400 });
  const slug = slugify(String(b.slug || b.name));
  if (await prisma.product.findUnique({ where: { slug } })) return NextResponse.json({ error: "That slug is already in use." }, { status: 409 });
  const product = await prisma.product.create({
    data: {
      name: String(b.name),
      slug,
      description: String(b.description ?? ""),
      shortDescription: String(b.shortDescription ?? ""),
      price: Number(b.price),
      compareAtPrice: b.compareAtPrice ? Number(b.compareAtPrice) : null,
      image: b.image ? String(b.image) : null,
      stock: Number(b.stock ?? 0),
      featured: Boolean(b.featured),
      newArrival: Boolean(b.newArrival),
      fabric: String(b.fabric ?? ""),
      fit: String(b.fit ?? ""),
      careInstructions: String(b.careInstructions ?? ""),
      categoryId: b.categoryId ? String(b.categoryId) : null,
    },
  });
  const sizes: string[] = Array.isArray(b.sizes) ? b.sizes : [];
  for (const [i, size] of sizes.entries()) {
    await prisma.productVariant.create({
      data: { productId: product.id, size: String(size), color: "Signature", colorHex: "#A9634A", stock: Math.floor(Number(b.stock ?? 0) / Math.max(1, sizes.length)), sortOrder: i },
    });
  }
  return NextResponse.json({ product }, { status: 201 });
}
