import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to view your orders." }, { status: 401 });
  const status = req.nextUrl.searchParams.get("status");
  const orders = await prisma.order.findMany({
    where: { userId: user.id, ...(status && status !== "all" ? { status } : {}) },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}
