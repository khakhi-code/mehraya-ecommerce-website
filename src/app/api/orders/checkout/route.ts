import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const order = await createOrder({
      email: String(body.email ?? ""),
      phone: String(body.phone ?? ""),
      shippingName: String(body.shippingName ?? ""),
      line1: String(body.line1 ?? ""),
      line2: String(body.line2 ?? ""),
      city: String(body.city ?? ""),
      state: String(body.state ?? ""),
      postalCode: String(body.postalCode ?? ""),
      country: String(body.country ?? "Pakistan"),
      paymentMethod: String(body.paymentMethod ?? "cod"),
      paymentReference: String(body.paymentReference ?? ""),
      couponCode: String(body.couponCode ?? ""),
      notes: String(body.notes ?? ""),
    });
    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
