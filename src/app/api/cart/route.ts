import { NextRequest, NextResponse } from "next/server";
import { addToCart, getCartData } from "@/lib/cart";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getCartData());
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const productId = String(body.productId ?? "");
    const variantId = body.variantId ? String(body.variantId) : null;
    const quantity = Math.min(10, Math.max(1, Number(body.quantity) || 1));
    if (!productId) return NextResponse.json({ error: "Product is required" }, { status: 400 });
    await addToCart(productId, variantId, quantity);
    return NextResponse.json(await getCartData());
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
