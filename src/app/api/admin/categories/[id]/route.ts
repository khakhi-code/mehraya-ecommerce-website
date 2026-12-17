import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  for (const key of ["name", "description", "image"]) if (b[key] !== undefined) data[key] = String(b[key]);
  if (b.slug) data.slug = slugify(String(b.slug));
  if (b.parentId !== undefined) data.parentId = b.parentId || null;
  if (b.isActive !== undefined) data.isActive = Boolean(b.isActive);
  const category = await prisma.category.update({ where: { id }, data: data as never });
  return NextResponse.json({ category });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const { id } = await params;
  await prisma.category.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ ok: true });
}
