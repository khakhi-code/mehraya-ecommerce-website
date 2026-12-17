import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, setSessionCookie, signToken } from "@/lib/auth";
import { mergeGuestCart } from "@/lib/cart";
import { slugify } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").toLowerCase().trim();
  const password = String(body.password ?? "");
  const firstName = String(body.firstName ?? "").trim();
  const lastName = String(body.lastName ?? "").trim();

  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  if (!firstName) return NextResponse.json({ error: "First name is required." }, { status: 400 });
  if (await prisma.user.findUnique({ where: { email } })) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const base = slugify(email.split("@")[0]) || "member";
  let username = base;
  let n = 1;
  while (await prisma.user.findUnique({ where: { username } })) username = `${base}${n++}`;

  const user = await prisma.user.create({
    data: {
      email,
      username,
      passwordHash: await hashPassword(password),
      firstName,
      lastName,
      phone: String(body.phone ?? ""),
    },
  });
  await setSessionCookie(await signToken(user.id));
  const merged = await mergeGuestCart(user.id);
  return NextResponse.json({ user: { id: user.id, email: user.email, firstName, lastName }, merged }, { status: 201 });
}
