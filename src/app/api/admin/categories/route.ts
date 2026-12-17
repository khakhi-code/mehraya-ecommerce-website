import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } }, parent: { select: { name: true } } },
  });
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const b = await req.json().catch(() => ({}));
  if (!b.name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
  const slug = slugify(String(b.slug || b.name));
  if (await prisma.category.findUnique({ where: { slug } })) return NextResponse.json({ error: "That slug is in use." }, { status: 409 });
  const category = await prisma.category.create({
    data: {
      name: String(b.name),
      slug,
      description: String(b.description ?? ""),
      image: b.image ? String(b.image) : null,
      parentId: b.parentId ? String(b.parentId) : null,
      isActive: b.isActive !== undefined ? Boolean(b.isActive) : true,
    },
  });
  return NextResponse.json({ category }, { status: 201 });
}
