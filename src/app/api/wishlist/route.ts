import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ids: [] });
  const rows = await prisma.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } });
  return NextResponse.json({ ids: rows.map((r) => r.productId) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to save favourites." }, { status: 401 });
  const { productId } = await req.json().catch(() => ({}));
  if (!productId) return NextResponse.json({ error: "Product is required" }, { status: 400 });
  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: user.id, productId: String(productId) } },
  });
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  }
  await prisma.wishlistItem.create({ data: { userId: user.id, productId: String(productId) } });
  return NextResponse.json({ saved: true });
}
