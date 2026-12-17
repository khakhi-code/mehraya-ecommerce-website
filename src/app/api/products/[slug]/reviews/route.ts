import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({ where: { OR: [{ slug }, { id: slug }] } });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const reviews = await prisma.review.findMany({
    where: { productId: product.id, isApproved: true },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { firstName: true, lastName: true } } },
  });
  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to write a review." }, { status: 401 });
  const { slug } = await params;
  const product = await prisma.product.findFirst({ where: { OR: [{ slug }, { id: slug }] } });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const purchased = await prisma.orderItem.findFirst({
    where: { productId: product.id, order: { userId: user.id, status: { not: "Cancelled" } } },
  });
  const body = await req.json().catch(() => ({}));
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Choose a rating from 1 to 5." }, { status: 400 });
  }
  if (!String(body.comment ?? "").trim()) {
    return NextResponse.json({ error: "Please write a short comment." }, { status: 400 });
  }
  const existing = await prisma.review.findUnique({ where: { productId_userId: { productId: product.id, userId: user.id } } });
  if (existing) return NextResponse.json({ error: "You have already reviewed this product." }, { status: 409 });

  const review = await prisma.review.create({
    data: {
      productId: product.id,
      userId: user.id,
      rating,
      title: String(body.title ?? ""),
      comment: String(body.comment).slice(0, 1200),
      verifiedPurchase: Boolean(purchased),
      isApproved: false,
    },
  });
  return NextResponse.json({ ok: true, reviewId: review.id }, { status: 201 });
}
