import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const body = await req.json().catch(() => ({}));
  const token = String(body.token ?? "");
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id }, { orderNumber: id }],
      ...(user?.isAdmin ? {} : user ? { userId: user.id } : token ? { guestToken: token } : { id: "__none__" }),
    },
  });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.status !== "Delivered") return NextResponse.json({ error: "Returns can only be requested for delivered orders." }, { status: 400 });
  if (!body.reason) return NextResponse.json({ error: "Tell us why you are returning this order." }, { status: 400 });

  const request = await prisma.returnRequest.create({
    data: {
      orderId: order.id,
      userId: user?.id ?? null,
      email: order.email,
      requestType: body.requestType === "exchange" ? "exchange" : "return",
      reason: String(body.reason).slice(0, 800),
      itemsSummary: (body.items as string[] | undefined)?.join(", ").slice(0, 500) ?? "",
      status: "Pending",
    },
  });
  await prisma.orderEvent.create({ data: { orderId: order.id, note: `Return request submitted (${request.requestType})` } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
