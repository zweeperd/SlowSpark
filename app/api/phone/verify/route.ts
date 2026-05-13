export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  phone: z.string(),
  code: z.string().length(6),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data = schema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { phone, code } = data.data;

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (user.phoneNumber !== phone)
    return NextResponse.json({ error: "Phone number mismatch" }, { status: 400 });

  if (!user.phoneVerifyCode || user.phoneVerifyCode !== code)
    return NextResponse.json({ error: "Invalid code" }, { status: 400 });

  if (!user.phoneVerifyExpiry || new Date() > user.phoneVerifyExpiry)
    return NextResponse.json({ error: "Code expired — request a new one" }, { status: 400 });

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      phoneVerified: true,
      phoneVerifyCode: null,
      phoneVerifyExpiry: null,
      onboardingStep: "DONE",
      onboardingDone: true,
    },
  });

  return NextResponse.json({ ok: true });
}
