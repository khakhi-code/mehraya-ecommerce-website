import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  for (const key of ["description", "code", "discountType"]) if (b[key] !== undefined) data[key] = String(b[key]);
  for (const key of ["value", "minOrderAmount", "maxDiscountAmount", "usageLimit"]) {
    if (b[key] !== undefined) data[key] = b[key] === "" || b[key] === null ? null : Number(b[key]);
  }
  if (b.isActive !== undefined) data.isActive = Boolean(b.isActive);
  const coupon = await prisma.coupon.update({ where: { id }, data: data as never });
  return NextResponse.json({ coupon });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const { id } = await params;
  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
