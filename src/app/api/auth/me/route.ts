import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ user, addresses });
}

export async function PATCH(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const data: Record<string, string> = {};
  for (const key of ["firstName", "lastName", "phone", "addressLine1", "addressLine2", "city", "state", "postalCode", "country"]) {
    if (body[key] !== undefined) data[key] = String(body[key]);
  }
  const user = await prisma.user.update({ where: { id: current.id }, data });
  const { passwordHash: _pw, ...safe } = user;
  return NextResponse.json({ user: safe });
}
