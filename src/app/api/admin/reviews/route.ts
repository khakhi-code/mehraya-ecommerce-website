import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const approved = req.nextUrl.searchParams.get("approved");
  const reviews = await prisma.review.findMany({
    where: approved && approved !== "all" ? { isApproved: approved === "true" } : {},
    include: { product: { select: { name: true } }, user: { select: { firstName: true, lastName: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reviews });
}
