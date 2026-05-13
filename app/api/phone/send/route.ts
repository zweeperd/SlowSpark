export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateOTP, sendVerificationSMS } from "@/lib/twilio";
import { z } from "zod";

const schema = z.object({
  phone: z.string().min(8).max(20),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data = schema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });

  const { phone } = data.data;

  // Check if phone is already taken by another user
  const existing = await prisma.user.findFirst({
    where: { phoneNumber: phone, id: { not: session.user.id } },
  });
  if (existing) return NextResponse.json({ error: "Phone number already in use" }, { status: 409 });

  const code = generateOTP();
  const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await prisma.user.update({
    where: { id: session.user.id },
    data: { phoneNumber: phone, phoneVerifyCode: code, phoneVerifyExpiry: expiry },
  });

  try {
    await sendVerificationSMS(phone, code);
  } catch {
    return NextResponse.json({ error: "Failed to send SMS. Check your phone number." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
