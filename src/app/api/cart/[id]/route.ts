import { NextRequest, NextResponse } from "next/server";
import { getCartData, removeCartItem, updateCartItem } from "@/lib/cart";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    await updateCartItem(id, Math.min(20, Math.max(0, Number(body.quantity) || 0)));
    return NextResponse.json(await getCartData());
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await removeCartItem(id);
    return NextResponse.json(await getCartData());
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
