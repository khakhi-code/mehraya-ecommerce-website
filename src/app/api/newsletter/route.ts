import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { email } = await req.json().catch(() => ({}));
  if (!email || !/^\S+@\S+\.\S+$/.test(String(email))) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  await prisma.newsletterSubscriber.upsert({
    where: { email: String(email).toLowerCase().trim() },
    update: { isActive: true },
    create: { email: String(email).toLowerCase().trim() },
  });
  return NextResponse.json({ ok: true });
}
