import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  return NextResponse.json({ settings: await prisma.storeSettings.findUnique({ where: { id: "store" } }) });
}

export async function PATCH(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const b = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  for (const key of ["standardShippingFee", "freeShippingThreshold", "pkrRate"]) {
    if (b[key] !== undefined) data[key] = b[key] === "" || b[key] === null ? null : Number(b[key]);
  }
  for (const key of ["deliveryMinDays", "deliveryMaxDays", "returnsWindowDays"]) {
    if (b[key] !== undefined) data[key] = Number(b[key]);
  }
  for (const key of ["deliveryAreas", "deliveryNote", "returnsPolicy", "bankTransferInstructions", "currencyCode"]) {
    if (b[key] !== undefined) data[key] = String(b[key]);
  }
  for (const key of ["codEnabled", "cardEnabled", "bankTransferEnabled", "walletEnabled"]) {
    if (b[key] !== undefined) data[key] = Boolean(b[key]);
  }
  const settings = await prisma.storeSettings.update({ where: { id: "store" }, data: data as never });
  return NextResponse.json({ settings });
}
