import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const found = await prisma.address.findFirst({ where: { id, userId: user.id } });
  if (!found) return NextResponse.json({ error: "Address not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  await prisma.$transaction(async (tx) => {
    if (b.isDefault) await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    await tx.address.update({
      where: { id },
      data: {
        label: b.label !== undefined ? String(b.label) : found.label,
        fullName: b.fullName !== undefined ? String(b.fullName) : found.fullName,
        phone: b.phone !== undefined ? String(b.phone) : found.phone,
        line1: b.line1 !== undefined ? String(b.line1) : found.line1,
        line2: b.line2 !== undefined ? String(b.line2) : found.line2,
        city: b.city !== undefined ? String(b.city) : found.city,
        state: b.state !== undefined ? String(b.state) : found.state,
        postalCode: b.postalCode !== undefined ? String(b.postalCode) : found.postalCode,
        country: b.country !== undefined ? String(b.country) : found.country,
        isDefault: b.isDefault !== undefined ? Boolean(b.isDefault) : found.isDefault,
      },
    });
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const found = await prisma.address.findFirst({ where: { id, userId: user.id } });
  if (!found) return NextResponse.json({ error: "Address not found." }, { status: 404 });
  await prisma.address.delete({ where: { id } });
  if (found.isDefault) {
    const next = await prisma.address.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
  }
  return NextResponse.json({ ok: true });
}
