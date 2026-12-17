import { NextRequest, NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email } = await req.json().catch(() => ({}));
  const user = await prisma.user.findUnique({ where: { email: String(email ?? "").toLowerCase().trim() } });
  // Always respond the same way to avoid leaking which emails are registered.
  if (!user) return NextResponse.json({ ok: true });
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret");
  const token = await new SignJWT({ sub: user.id, purpose: "password-reset" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);
  // No mail provider is configured in this build. The secret link is returned in
  // development only. Configure an email provider to deliver it in production.
  const link = `/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;
  return NextResponse.json({ ok: true, ...(process.env.NODE_ENV === "development" ? { devLink: link } : {}) });
}

export async function PUT(req: NextRequest) {
  const { token, password } = await req.json().catch(() => ({}));
  if (String(password ?? "").length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret");
    const { payload } = await jwtVerify(String(token ?? ""), secret);
    if (payload.purpose !== "password-reset" || typeof payload.sub !== "string") throw new Error("bad token");
    await prisma.user.update({ where: { id: payload.sub }, data: { passwordHash: await hashPassword(String(password)) } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 });
  }
}
