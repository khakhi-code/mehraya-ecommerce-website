import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const request = await prisma.returnRequest.update({
    where: { id },
    data: { status: String(b.status ?? "Pending"), adminNotes: String(b.adminNotes ?? "") },
  });
  return NextResponse.json({ request });
}
