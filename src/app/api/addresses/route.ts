import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const addresses = await prisma.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  return NextResponse.json({ addresses });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b.fullName || !b.phone || !b.line1 || !b.city || !b.postalCode) {
    return NextResponse.json({ error: "Please complete all required address fields." }, { status: 400 });
  }
  await prisma.$transaction(async (tx) => {
    if (b.isDefault) await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    await tx.address.create({
      data: {
        userId: user.id,
        label: String(b.label || "Home"),
        fullName: String(b.fullName),
        phone: String(b.phone),
        line1: String(b.line1),
        line2: String(b.line2 || ""),
        city: String(b.city),
        state: String(b.state || ""),
        postalCode: String(b.postalCode),
        country: String(b.country || "Pakistan"),
        isDefault: Boolean(b.isDefault),
      },
    });
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
