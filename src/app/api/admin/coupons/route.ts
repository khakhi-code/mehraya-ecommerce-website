import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const b = await req.json().catch(() => ({}));
  if (!b.code || !b.value) return NextResponse.json({ error: "Code and value are required." }, { status: 400 });
  const code = String(b.code).toUpperCase().trim();
  if (await prisma.coupon.findUnique({ where: { code } })) return NextResponse.json({ error: "That code exists." }, { status: 409 });
  const coupon = await prisma.coupon.create({
    data: {
      code,
      description: String(b.description ?? ""),
      discountType: b.discountType === "fixed" ? "fixed" : "percent",
      value: Number(b.value),
      minOrderAmount: Number(b.minOrderAmount ?? 0),
      maxDiscountAmount: b.maxDiscountAmount ? Number(b.maxDiscountAmount) : null,
      usageLimit: b.usageLimit ? Number(b.usageLimit) : null,
      isActive: b.isActive !== undefined ? Boolean(b.isActive) : true,
    },
  });
  return NextResponse.json({ coupon }, { status: 201 });
}
