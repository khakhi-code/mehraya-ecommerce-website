import { NextRequest, NextResponse } from "next/server";
import { getCartData } from "@/lib/cart";
import { validateCoupon } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { code } = await req.json().catch(() => ({}));
  const cart = await getCartData();
  const result = await validateCoupon(String(code ?? ""), cart.subtotal);
  if (!result.valid) return NextResponse.json(result, { status: 400 });
  return NextResponse.json({ ...result, newTotal: Math.max(0, cart.subtotal - result.discount + cart.shipping) });
}
