import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const data: Record<string, string | null> = {};
  if (b.status) data.status = String(b.status);
  if (b.paymentStatus) data.paymentStatus = String(b.paymentStatus);
  if (b.trackingNumber !== undefined) data.trackingNumber = String(b.trackingNumber) || null;
  if (b.courier !== undefined) data.courier = String(b.courier) || null;

  // Restock when an order is cancelled from the admin side.
  if (data.status === "Cancelled" && order.status !== "Cancelled") {
    await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        if (item.productId) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        if (item.variantId) await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
      }
      await tx.order.update({ where: { id }, data: data as never });
      await tx.orderEvent.create({ data: { orderId: id, status: data.status, note: "Cancelled by admin" } });
    });
  } else {
    await prisma.order.update({ where: { id }, data: data as never });
    await prisma.orderEvent.create({
      data: { orderId: id, status: data.status ?? null, paymentStatus: data.paymentStatus ?? null, note: b.note ? String(b.note) : "Status updated" },
    });
  }
  return NextResponse.json({ ok: true });
}
