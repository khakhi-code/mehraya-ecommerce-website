import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const number = String(body.number ?? "").trim().toUpperCase();
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!number || !email) return NextResponse.json({ error: "Enter your order number and email." }, { status: 400 });
  const order = await prisma.order.findFirst({
    where: { orderNumber: number, email },
    include: { items: true, events: { orderBy: { createdAt: "asc" } } },
  });
  if (!order) return NextResponse.json({ error: "No order matched those details." }, { status: 404 });
  return NextResponse.json({ order });
}
