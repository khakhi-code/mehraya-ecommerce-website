import { NextResponse } from "next/server";
import { getStoreSettings } from "@/lib/money";

export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getStoreSettings();
  return NextResponse.json({
    id: s.id,
    standardShippingFee: s.standardShippingFee,
    freeShippingThreshold: s.freeShippingThreshold,
    deliveryMinDays: s.deliveryMinDays,
    deliveryMaxDays: s.deliveryMaxDays,
    deliveryNote: s.deliveryNote,
    returnsWindowDays: s.returnsWindowDays,
    returnsPolicy: s.returnsPolicy,
    codEnabled: s.codEnabled,
    cardEnabled: s.cardEnabled,
    bankTransferEnabled: s.bankTransferEnabled,
    walletEnabled: s.walletEnabled,
    bankTransferInstructions: s.bankTransferInstructions,
    currencyCode: s.currencyCode,
    pkrRate: s.pkrRate,
  });
}
