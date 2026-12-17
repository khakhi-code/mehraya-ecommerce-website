import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  for (const key of ["name", "description", "shortDescription", "image", "fabric", "material", "fit", "careInstructions", "categoryId"]) {
    if (b[key] !== undefined) data[key] = b[key] === "" ? null : String(b[key]);
  }
  if (b.slug) data.slug = slugify(String(b.slug));
  for (const key of ["price", "compareAtPrice", "stock"]) {
    if (b[key] !== undefined) data[key] = b[key] === "" || b[key] === null ? null : Number(b[key]);
  }
  if (b.featured !== undefined) data.featured = Boolean(b.featured);
  if (b.newArrival !== undefined) data.newArrival = Boolean(b.newArrival);
  if (b.isActive !== undefined) data.isActive = Boolean(b.isActive);
  const product = await prisma.product.update({ where: { id }, data: data as never });
  return NextResponse.json({ product });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const { id } = await params;
  await prisma.product.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ ok: true });
}
