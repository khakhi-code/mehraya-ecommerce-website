import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const token = req.nextUrl.searchParams.get("token");
  if (!user && !token) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id }, { orderNumber: id }],
      ...(user?.isAdmin ? {} : user ? { userId: user.id } : { guestToken: token }),
    },
    include: { items: true, events: { orderBy: { createdAt: "asc" } }, returns: true },
  });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order });
}
