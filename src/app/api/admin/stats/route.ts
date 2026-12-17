import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfDay.getTime() - 7 * 86400000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const [orders, revenueDay, revenueWeek, revenueMonth, products, pending, lowStock, reviews] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ where: { createdAt: { gte: startOfDay }, status: { not: "Cancelled" } }, _sum: { totalPrice: true } }),
    prisma.order.aggregate({ where: { createdAt: { gte: startOfWeek }, status: { not: "Cancelled" } }, _sum: { totalPrice: true } }),
    prisma.order.aggregate({ where: { createdAt: { gte: startOfMonth }, status: { not: "Cancelled" } }, _sum: { totalPrice: true } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.count({ where: { status: "Pending" } }),
    prisma.product.count({ where: { stock: { lt: 5 }, isActive: true } }),
    prisma.review.count({ where: { isApproved: false } }),
  ]);
  const recent = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, orderNumber: true, email: true, totalPrice: true, status: true, paymentStatus: true, createdAt: true } });
  return NextResponse.json({
    orders, products, pending, lowStock, reviews,
    revenueDay: revenueDay._sum.totalPrice ?? 0,
    revenueWeek: revenueWeek._sum.totalPrice ?? 0,
    revenueMonth: revenueMonth._sum.totalPrice ?? 0,
    recent,
  });
}
